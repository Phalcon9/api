/** Parses a short duration string like "15m", "7d", "30s", "12h" into ms. */
export function parseDuration(input: string): number {
  const match = /^(\d+)\s*([smhd])$/.exec(input.trim());
  if (!match) return Number(input) || 0;
  const value = Number(match[1]);
  const unit = match[2];
  const mult =
    unit === 's' ? 1_000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
  return value * mult;
}
