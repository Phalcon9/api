/** "RESCHEDULE_REQUESTED" -> "Reschedule requested" */
export function humanize(value: string): string {
  return value
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

/** Date -> "YYYY-MM-DD" */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
