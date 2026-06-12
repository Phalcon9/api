import { humanize, isoDate } from './format';
import { parseDuration } from './duration';

describe('humanize', () => {
  it('title-cases single words', () => {
    expect(humanize('CONFIRMED')).toBe('Confirmed');
  });
  it('handles multi-word enums', () => {
    expect(humanize('RESCHEDULE_REQUESTED')).toBe('Reschedule requested');
  });
});

describe('isoDate', () => {
  it('formats a Date to YYYY-MM-DD', () => {
    expect(isoDate(new Date('2026-06-18T00:00:00Z'))).toBe('2026-06-18');
  });
});

describe('parseDuration', () => {
  it('parses common token TTLs', () => {
    expect(parseDuration('30s')).toBe(30_000);
    expect(parseDuration('15m')).toBe(900_000);
    expect(parseDuration('2h')).toBe(7_200_000);
    expect(parseDuration('7d')).toBe(604_800_000);
  });
});
