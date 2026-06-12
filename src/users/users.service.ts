import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const userInclude = { patient: true, doctor: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: userInclude,
    });
  }

  async createPatientUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }) {
    const patientId = await this.generatePatientId();
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: Role.PATIENT,
        patient: { create: { patientId } },
      },
      include: userInclude,
    });
  }

  /** Generates a unique public patient id, e.g. "LC-523456". */
  private async generatePatientId(): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = `LC-${100000 + Math.floor(Math.random() * 900000)}`;
      const exists = await this.prisma.patient.findUnique({
        where: { patientId: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    throw new Error('Could not generate a unique patient id');
  }
}
