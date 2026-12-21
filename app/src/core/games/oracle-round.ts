// Learning Oracle only: balances concept repair, delayed transfer and new practice.
// Uses existing study/game history without changing OA evidence, rewards or case IDs.
import type { Decision } from './decision-engine'
import { validDecision } from './decision-engine'
import type { CourseQuestion, PracticeAttempt } from '../course/content'
import type { WorkspaceState } from '../workspace'
import { object } from '../sanctuary'

type Result = { correct: boolean; independent: boolean; at: number | null; serial: number }
type Evidence = { count: number; latest?: Result; assessed?: Result }
const promptKey = (q: Decision) => q.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
const reviewDelay = 3 * 86400000

function time(value: unknown, now: number) {
  const at = typeof value === 'string' ? Date.parse(value) : NaN
  return Number.isFinite(at) && at <= now ? at : null
}
function newer(a: Result, b: Result | undefined) {
  if (!b) return true
  if (a.at !== null && b.at !== null) return a.at > b.at || (a.at === b.at && a.serial > b.serial)
  if (a.at !== null || b.at !== null) return a.at !== null
  return a.serial > b.serial
}

export function oracleEvidence(
  bank: readonly Decision[],
  study: readonly PracticeAttempt[],
  progress: WorkspaceState['progress'],
  now = Date.now(),
) {
  const byId = new Map(bank.map(q => [q.id, q]))
  const history = new Map<string, Evidence>()
  let serial = 0
  function add(id: string, correct: boolean, independent: boolean, timestamp: unknown, durable = false) {
    if (!byId.has(id)) return
    const result: Result = { correct, independent, at: time(timestamp, now), serial: ++serial }
    const old = history.get(id) ?? { count: 0 }
    old.count = durable ? Math.max(1, old.count) : old.count + 1
    if (newer(result, old.latest)) old.latest = result
    if (independent && newer(result, old.assessed)) old.assessed = result
    history.set(id, old)
  }
  for (const a of study) {
    const q = byId.get(a.question)
    // Grade the saved choice against the original bank; malformed choices are not evidence.
    if (!q || typeof a.chosen !== 'string' || !q.options.includes(a.chosen)) continue
    add(q.id, a.chosen === q.answer, a.mode === 'independent' || a.mode === 'test', a.at)
  }
  const workshop = progress.manipulativePracticeV1
  if (Array.isArray(workshop))
    for (const value of workshop) {
      const a = object(value)
      if (typeof a.id === 'string' && typeof a.correct === 'boolean') add(a.id, a.correct, a.independent === true, a.at)
    }
  // The capped practice log may no longer contain older independent attempts.
  for (const [key, value] of Object.entries(object(progress.workshopIndependentV1))) {
    if (!key.startsWith('workshop:')) continue
    const a = object(value)
    if (typeof a.correct === 'boolean') add(key.slice('workshop:'.length), a.correct, true, a.at, true)
  }
  return history
}

export function oracleRound(
  bank: readonly Decision[],
  metadata: ReadonlyMap<string, CourseQuestion>,
  study: readonly PracticeAttempt[],
  progress: WorkspaceState['progress'],
  limit = 10,
  now = Date.now(),
) {
  const pool = [...new Map(bank.filter(validDecision).map(q => [q.id, q])).values()]
  const history = oracleEvidence(pool, study, progress, now)
  const selected: Decision[] = [],
    selectedPrompts = new Set<string>(),
    topicCounts = new Map<string, number>(),
    competencyCounts = new Map<string, number>()
  const available = (q: Decision) => !selectedPrompts.has(promptKey(q))
  const topic = (q: Decision) => q.topic ?? q.competency
  const group = (q: Decision) => {
    const concept = metadata.get(q.id)?.conceptId
    return concept ? 'concept:' + concept : q.topic ? 'topic:' + q.topic : 'item:' + q.id
  }
  const groups = new Map<string, Decision[]>()
  for (const q of pool) {
    const key = group(q)
    const items = groups.get(key) ?? []
    items.push(q)
    groups.set(key, items)
  }
  const exposedPrompts = new Set(pool.filter(q => history.has(q.id)).map(promptKey))
  const fresh = (q: Decision) => !exposedPrompts.has(promptKey(q))
  const missed = (q: Decision) => {
    const h = history.get(q.id)
    return (h?.assessed ?? h?.latest)?.correct === false
  }
  const encountered = (q: Decision) => history.get(q.id)?.count ?? 0
  const weakResult = (q: Decision) => history.get(q.id)?.assessed ?? history.get(q.id)?.latest
  function take(q: Decision | undefined) {
    if (!q || selected.length >= limit || !available(q)) return false
    selected.push(q)
    selectedPrompts.add(promptKey(q))
    topicCounts.set(topic(q), (topicCounts.get(topic(q)) ?? 0) + 1)
    competencyCounts.set(q.competency, (competencyCounts.get(q.competency) ?? 0) + 1)
    return true
  }
  const balance = (a: Decision, b: Decision) =>
    (competencyCounts.get(a.competency) ?? 0) - (competencyCounts.get(b.competency) ?? 0) ||
    (topicCounts.get(topic(a)) ?? 0) - (topicCounts.get(topic(b)) ?? 0)
  function newVariant(items: Decision[]) {
    return items
      .filter(q => available(q) && fresh(q))
      .sort((a, b) => (metadata.get(b.id)?.difficulty ?? 3) - (metadata.get(a.id)?.difficulty ?? 3) || balance(a, b))[0]
  }
  const practicedGroups = new Set<string>()
  const weakGroups = [...groups]
    .map(([id, items]) => ({
      id,
      items,
      errors: items.filter(missed),
      verified: items.filter(q => history.get(q.id)?.assessed?.correct === false).length,
    }))
    .filter(g => g.errors.length)
    .sort((a, b) => b.verified - a.verified || b.errors.length - a.errors.length)
  // Cap repair at 40% of a normal round so broad coverage is not lost.
  const repairQuota = Math.min(4, Math.max(1, Math.floor(limit * 0.4)))
  for (const g of weakGroups) {
    if (selected.length >= repairQuota) break
    const original = g.errors
      .filter(available)
      .sort((a, b) => Number(!!history.get(b.id)?.assessed) - Number(!!history.get(a.id)?.assessed) || balance(a, b))[0]
    if (!original) continue
    const failure = weakResult(original)
    // If the learner already independently succeeded on a related item after this error,
    // revisit the original to verify repair rather than endlessly presenting new variants.
    const hasLaterSuccess =
      failure &&
      g.items.some(q => {
        const result = history.get(q.id)?.assessed
        return q.id !== original.id && !!result?.correct && newer(result, failure)
      })
    if (take((hasLaterSuccess ? undefined : newVariant(g.items)) ?? original)) practicedGroups.add(g.id)
  }
  // Delayed review needs trustworthy time evidence. A recent success in a group
  // prevents prematurely calling it a spaced review; guided practice cannot clear a miss.
  const dueGroups = [...groups]
    .filter(([id, items]) => !practicedGroups.has(id) && !items.some(missed))
    .map(([id, items]) => {
      const verified = items.map(q => history.get(q.id)?.assessed).filter((a): a is Result => !!a)
      const last = verified.reduce<Result | undefined>(
        (latest, result) => (newer(result, latest) ? result : latest),
        undefined,
      )
      return { id, items, last }
    })
    .filter(g => g.last?.correct && g.last.at !== null && now - g.last.at >= reviewDelay)
    .sort((a, b) => a.last!.at! - b.last!.at!)
  let review = 0
  for (const g of dueGroups) {
    if (review >= Math.min(2, Math.floor(limit * 0.2)) || selected.length >= limit) break
    const fallback = g.items
      .filter(q => available(q) && history.get(q.id)?.assessed?.correct)
      .sort((a, b) => (history.get(a.id)?.assessed?.at ?? Infinity) - (history.get(b.id)?.assessed?.at ?? Infinity))[0]
    if (take(newVariant(g.items) ?? fallback)) review++
  }
  // Fill from new questions first, alternating competencies and topics. Only when
  // new distinct prompts run out do we use least-exposed familiar questions.
  while (selected.length < limit) {
    const next = pool
      .filter(available)
      .sort(
        (a, b) =>
          Number(!fresh(a)) - Number(!fresh(b)) ||
          balance(a, b) ||
          encountered(a) - encountered(b) ||
          Number(!missed(a)) - Number(!missed(b)),
      )[0]
    if (!take(next)) break
  }
  return selected
}

/** Deterministic position variation: text-valued answers and checkpoints remain valid after reload. */
export function oracleOptions(q: Decision, round: readonly Decision[]) {
  const seed = round.map(item => item.id).join('|') + ':' + q.id
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619)
  const options = [...q.options]
  for (let i = options.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 16), 16777619)
    const j = (hash >>> 0) % (i + 1)
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  return options
}
