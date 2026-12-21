// Course-neutral, deterministic manipulatives. Content packs own academic meaning.
export type Tile = { id: string; label: string }
export type TileTransfer = {
  prompt: string
  options: string[]
  answer: string
  feedback: string[]
  rehearse: string
}
export function validTileTransfer(t: TileTransfer) {
  return (
    !!t.prompt &&
    !!t.rehearse &&
    t.options.length >= 2 &&
    t.options.every(Boolean) &&
    new Set(t.options).size === t.options.length &&
    t.options.includes(t.answer) &&
    t.feedback.length === t.options.length &&
    t.feedback.every(Boolean)
  )
}
export type Activity = {
  id: string
  course: string
  topic: string
  prompt: string
  tiles: Tile[]
  solution: string[]
  why: string
  transfer?: TileTransfer
}
export function validateActivity(a: Activity) {
  const ids = a.tiles.map(t => t.id)
  return (
    !!a.id &&
    !!a.course &&
    !!a.topic &&
    !!a.prompt &&
    !!a.why &&
    ids.length >= 2 &&
    new Set(ids).size === ids.length &&
    a.solution.length > 0 &&
    new Set(a.solution).size === a.solution.length &&
    a.solution.every(id => ids.includes(id)) &&
    (!a.transfer || validTileTransfer(a.transfer))
  )
}
export function place(a: Activity, current: readonly string[], id: string, index = current.length) {
  if (!validateActivity(a) || !a.tiles.some(t => t.id === id) || !Number.isInteger(index)) return [...current]
  const next = current.filter(t => t !== id)
  next.splice(Math.max(0, Math.min(index, next.length)), 0, id)
  return next
}
export function checkActivity(a: Activity, placed: readonly string[]) {
  return validateActivity(a) && placed.length === a.solution.length && placed.every((id, i) => id === a.solution[i])
}
export function prioritizeActivities(
  pack: readonly Activity[],
  history: readonly { id: string; correct: boolean }[],
  transferHistory: ReadonlyMap<string, boolean> = new Map(),
) {
  const latest = new Map(history.map(h => [h.id, h.correct]))
  return pack
    .filter(validateActivity)
    .slice()
    .sort((a, b) => rank(a.id) - rank(b.id))
  function rank(id: string) {
    return latest.get(id) === false || transferHistory.get(id) === false ? 0 : latest.has(id) ? 2 : 1
  }
}
