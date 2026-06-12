import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { parseDuration } from '../common/utils/duration';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

type UserWithProfiles = Prisma.UserGetPayload<{
  include: { patient: true; doctor: true };
}>;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: string;
  patientId: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }
    const passwordHash = await argon2.hash(dto.password);
    const user = await this.users.createPatientUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });
    return this.issueSession(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    return this.issueSession(user);
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();
    return this.toPublicUser(user);
  }

  async refresh(rawToken: string | undefined) {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token.');

    let payload: { sub: string; jti: string };
    try {
      payload = await this.jwt.verifyAsync(rawToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const row = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });
    if (!row || row.revokedAt || row.expiresAt < new Date()) {
      // Possible token reuse — revoke the whole family defensively.
      if (row) await this.revokeAllForUser(row.userId);
      throw new UnauthorizedException('Refresh token expired or revoked.');
    }
    if (!(await argon2.verify(row.tokenHash, rawToken))) {
      await this.revokeAllForUser(row.userId);
      throw new UnauthorizedException('Refresh token mismatch.');
    }

    // Rotate: revoke the used token, mint a fresh pair.
    await this.prisma.refreshToken.update({
      where: { id: row.id },
      data: { revokedAt: new Date() },
    });
    const user = await this.users.findById(row.userId);
    if (!user) throw new UnauthorizedException();

    const accessToken = await this.signAccess(user);
    const refreshToken = await this.createRefreshToken(user.id);
    return { accessToken, refreshToken };
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    try {
      const payload = await this.jwt.verifyAsync<{ jti: string }>(rawToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
      await this.prisma.refreshToken.updateMany({
        where: { id: payload.jti, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch {
      /* already invalid — nothing to revoke */
    }
  }

  // --- internals -----------------------------------------------------------

  private async issueSession(user: UserWithProfiles) {
    const accessToken = await this.signAccess(user);
    const refreshToken = await this.createRefreshToken(user.id);
    return { user: this.toPublicUser(user), accessToken, refreshToken };
  }

  private signAccess(user: UserWithProfiles): Promise<string> {
    return this.jwt.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        pid: user.patient?.id ?? null,
        did: user.doctor?.id ?? null,
      },
      {
        secret: this.config.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: (this.config.get<string>('ACCESS_TOKEN_TTL') ??
          '15m') as JwtSignOptions['expiresIn'],
      },
    );
  }

  private async createRefreshToken(userId: string): Promise<string> {
    const ttl = this.config.get<string>('REFRESH_TOKEN_TTL') ?? '7d';
    const expiresAt = new Date(Date.now() + parseDuration(ttl));
    const row = await this.prisma.refreshToken.create({
      data: { userId, tokenHash: 'pending', expiresAt },
    });
    const token = await this.jwt.signAsync(
      { sub: userId, jti: row.id },
      {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: ttl as JwtSignOptions['expiresIn'],
      },
    );
    await this.prisma.refreshToken.update({
      where: { id: row.id },
      data: { tokenHash: await argon2.hash(token) },
    });
    return token;
  }

  private revokeAllForUser(userId: string) {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private toPublicUser(user: UserWithProfiles): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      patientId: user.patient?.patientId ?? null,
    };
  }
}
