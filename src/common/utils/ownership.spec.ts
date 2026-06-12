import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { assertOwnership } from './ownership';

describe('assertOwnership', () => {
  it('throws NotFound when the entity is null', () => {
    expect(() => assertOwnership(null, 'patientId', 'p1')).toThrow(
      NotFoundException,
    );
  });

  it('throws Forbidden when the owner does not match', () => {
    expect(() =>
      assertOwnership({ patientId: 'p2' }, 'patientId', 'p1'),
    ).toThrow(ForbiddenException);
  });

  it('throws Forbidden when ownerId is missing', () => {
    expect(() =>
      assertOwnership({ patientId: 'p1' }, 'patientId', null),
    ).toThrow(ForbiddenException);
  });

  it('returns the entity when owned', () => {
    const entity = { patientId: 'p1', value: 42 };
    expect(assertOwnership(entity, 'patientId', 'p1')).toBe(entity);
  });
});
