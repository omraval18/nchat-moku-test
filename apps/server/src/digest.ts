/** The busiest hours of a day, for the daily digest. */
export function busiestHours(hours: number[]) {
  return [...new Set(hours)].sort((a, b) => a - b);
}
