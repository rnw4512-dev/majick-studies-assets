export type MatchItem = { id: string; label: string; target: string; why: string }
export type MatchPack = {
  id: string
  course: string
  title: string
  targets: { id: string; label: string; group?: string }[]
  items: MatchItem[]
}
export function validPack(p: MatchPack) {
  const ids = p.targets.map(t => t.id)
  return (
    p.items.length > 0 &&
    ids.length > 1 &&
    new Set(ids).size === ids.length &&
    new Set(p.items.map(i => i.id)).size === p.items.length &&
    p.items.every(i => ids.includes(i.target) && !!i.why)
  )
}
export function gradeMatch(p: MatchPack, item: string, target: string) {
  return validPack(p) && p.items.some(i => i.id === item && i.target === target)
}

// Select a compact, balanced board; prefer unseen cards before repeat repair.
export function matchingRound(p: MatchPack, history: readonly { id: string; correct: boolean }[]) {
  const seen = new Map<string, { count: number; last: number; correct: boolean }>()
  history.forEach((h, last) => {
    if (h.id.startsWith(p.id + ':')) {
      const id = h.id.slice(p.id.length + 1)
      seen.set(id, { count: (seen.get(id)?.count ?? 0) + 1, last, correct: h.correct })
    }
  })
  const items = p.targets.flatMap(
    t =>
      p.items
        .filter(i => i.target === t.id)
        .sort((a, b) => {
          const x = seen.get(a.id),
            y = seen.get(b.id)
          return (
            (x?.count ?? 0) - (y?.count ?? 0) ||
            Number(x?.correct ?? false) - Number(y?.correct ?? false) ||
            (x?.last ?? -1) - (y?.last ?? -1)
          )
        })[0] ?? [],
  )
  return items
}
