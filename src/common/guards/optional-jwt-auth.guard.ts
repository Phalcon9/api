import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Authenticates if a valid bearer token is present, but never rejects the
 * request when it's missing/invalid. Used on public routes that personalize
 * behaviour for logged-in users (e.g. linking an appointment to a patient).
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = unknown>(_err: unknown, user: TUser): TUser {
    return user || (undefined as unknown as TUser);
  }
}
