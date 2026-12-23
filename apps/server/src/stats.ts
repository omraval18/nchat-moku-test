/** Message counts per room, smallest first. */
export function sortedCounts(counts: number[]) {
  return [...counts].sort((a, b) => a - b);
}

/** The middle value, used for "a typical room has N messages". */
export function median(counts: number[]) {
  const sorted = [...counts].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}
