import type { CourseActivities } from './course-activities'
import type { WorkspaceState } from '../workspace'
export const workshopIds = ['forge', 'pattern', 'pillars', 'rope', 'diagnosis', 'council'] as const
export type WorkshopId = (typeof workshopIds)[number]
export const workshopTitles: Record<WorkshopId, string> = {
  forge: "The Alchemist's Forge",
  pattern: 'The Pattern Sanctum',
  pillars: 'The Pillars Chamber',
  rope: 'The Knowledge Weaver',
  diagnosis: 'The Learning Oracle',
  council: 'The Intervention Council',
}
export function workshopMastery(pack: CourseActivities, progress: WorkspaceState['progress']) {
  const latest = new Map<string, boolean>()
  const firstIndependent = new Map<string, boolean>(),
    latestIndependent = new Map<string, boolean>(),
    guided = new Set<string>()
  const raw = progress.manipulativePracticeV1
  if (Array.isArray(raw))
    for (const h of raw)
      if (
        h &&
        typeof h === 'object' &&
        !Array.isArray(h) &&
        typeof h.id === 'string' &&
        typeof h.correct === 'boolean'
      ) {
        latest.set(h.id, h.correct)
        if (h.independent === true) {
          if (!firstIndependent.has(h.id)) firstIndependent.set(h.id, h.correct)
          latestIndependent.set(h.id, h.correct)
        } else if (h.independent === false) guided.add(h.id)
      }
  return workshopIds.map(id => {
    const source = pack[id]
    const ids = [
      ...new Set(Array.isArray(source) ? source.map(a => a.id) : source.items.map(a => source.id + ':' + a.id)),
    ]
    const attempted = ids.filter(i => latest.has(i)).length,
      correct = ids.filter(i => latest.get(i) === true).length,
      missed = attempted - correct,
      total = ids.length
    const independentAttempted = ids.filter(i => latestIndependent.has(i)).length
    const independentCorrect = ids.filter(i => latestIndependent.get(i) === true).length
    const firstCorrect = ids.filter(i => firstIndependent.get(i) === true).length
    const repaired = ids.filter(i => firstIndependent.get(i) === false && latestIndependent.get(i) === true).length
    const guidedAttempted = ids.filter(i => guided.has(i)).length
    return {
      independentAttempted,
      independentCorrect,
      independentMissed: independentAttempted - independentCorrect,
      firstTryAccuracy: independentAttempted ? Math.round((firstCorrect / independentAttempted) * 100) : null,
      independentAccuracy: independentAttempted ? Math.round((independentCorrect / independentAttempted) * 100) : null,
      repaired,
      guidedAttempted,
      id,
      title: pack.cards?.[id]?.title ?? workshopTitles[id],
      attempted,
      correct,
      missed,
      total,
      unseen: total - attempted,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : null,
      coverage: total ? Math.round((attempted / total) * 100) : 0,
    }
  })
}
export function nextWorkshop(pack: CourseActivities, progress: WorkspaceState['progress']) {
  const rows = workshopMastery(pack, progress)
  return rows
    .filter(r => r.missed > 0 || r.unseen > 0)
    .sort(
      (a, b) =>
        Number(b.missed > 0) - Number(a.missed > 0) || (a.accuracy ?? 0) - (b.accuracy ?? 0) || a.coverage - b.coverage,
    )[0]
}
