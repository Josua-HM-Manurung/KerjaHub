/** Page numbers to show, with null for gaps, e.g. (5, 12) -> [1, null, 4, 5, 6, null, 12] */
export function pageWindow(current: number, total: number, radius = 1): (number | null)[] {
  if (total < 1) return [];
  const pages = new Set<number>([1, total]);
  for (let p = current - radius; p <= current + radius; p++) {
    if (p >= 1 && p <= total) pages.add(p);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const result: (number | null)[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(null);
    result.push(page);
  });
  return result;
}
