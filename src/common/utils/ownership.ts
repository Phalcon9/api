import { ForbiddenException, NotFoundException } from '@nestjs/common';

/**
 * Service-layer ownership check (IDOR protection). Throws 404 if the entity is
 * missing, 403 if it exists but isn't owned by the current actor.
 */
export function assertOwnership<T extends Record<string, unknown>>(
  entity: T | null,
  ownerField: keyof T,
  ownerId: string | null | undefined,
  label = 'resource',
): T {
  if (!entity) {
    throw new NotFoundException(`The requested ${label} was not found.`);
  }
  if (!ownerId || entity[ownerField] !== ownerId) {
    throw new ForbiddenException(`You do not have access to this ${label}.`);
  }
  return entity;
}
