// Reusable largest-remainder allocation; stable tie-breaking by declared course order.
export function weightedQuotas(weights: readonly number[], total: number): number[] {
  if (
    !Number.isInteger(total) ||
    total < 0 ||
    !weights.length ||
    weights.some(w => !Number.isFinite(w) || w < 0) ||
    !weights.some(w => w > 0)
  )
    throw Error('Invalid assessment blueprint')
  const sum = weights.reduce((a, b) => a + b, 0),
    raw = weights.map(w => (w / sum) * total),
    counts = raw.map(Math.floor)
  const order = raw.map((v, i) => ({ i, fraction: v - counts[i] })).sort((a, b) => b.fraction - a.fraction || a.i - b.i)
  const remainder = total - counts.reduce((a, b) => a + b, 0)
  for (let i = 0; i < remainder; i++) counts[order[i].i]++
  return counts
}
export const d669Blueprint = { course: 'D669', minutes: 100, questions: 55, weights: [19, 33, 14, 14, 19] as const }
