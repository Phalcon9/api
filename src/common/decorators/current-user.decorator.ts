import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthUser {
  userId: string;
  email: string;
  role: string;
  /** Present when the user is a PATIENT. */
  patientId?: string | null;
  /** Present when the user is a DOCTOR linked to a doctor profile. */
  doctorId?: string | null;
}

/**
 * Injects the authenticated user (set by JwtStrategy) into a handler param.
 * Optionally pass a property name: `@CurrentUser('userId') id: string`.
 */
export const CurrentUser = createParamDecorator(
  (data: keyof AuthUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return data ? request.user?.[data] : request.user;
  },
);
