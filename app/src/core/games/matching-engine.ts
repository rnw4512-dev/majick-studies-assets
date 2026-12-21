export type MatchItem = { id: string; label: string; target: string; why: string; application?: string }
export type MatchPack = {
  id: string
  course: string
  title: string
  targets: { id: string; label: string; group?: string; description?: string }[]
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

// The selected board remains unchanged, but cards are not displayed in the same order as
// their concept gates. Canonical IDs make the displayed order stable on reload, even for
// checkpoints stored before this display improvement.
export function matchingDisplayOrder(p: MatchPack, items: readonly MatchItem[]) {
  const cards = [...items].sort((a, b) => a.id.localeCompare(b.id))
  const seed = p.id + ':' + cards.map(i => i.id).join('|')
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619)
  for (let i = cards.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 16), 16777619)
    const j = (hash >>> 0) % (i + 1)
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  const gates = [...new Set(p.targets.map(t => t.group ?? ''))].flatMap(group =>
    p.targets.filter(t => (t.group ?? '') === group),
  )
  if (cards.length > 1 && cards.length === gates.length && cards.every((card, i) => card.target === gates[i].id))
    cards.push(cards.shift()!)
  return cards
}
