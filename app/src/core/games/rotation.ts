import { gameKind, gameCourse, courseParts } from './game-course'
import { assessmentEligible, type D669Question } from '../d669-content'
import type { WorkspaceState } from '../workspace'
import type { CourseContent, CourseQuestion } from '../course/content'
import type { StudyEngine } from '../course/study'
export type Exposure = { count: number; last: number }
export type Rotation = { clock: number; seen: Record<string, Exposure>; lastBank: Record<string, string[]> }
export const emptyRotation = (): Rotation => ({ clock: 0, seen: {}, lastBank: {} })
export const promptKey = (q: D669Question) => q.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
import { realmQuestions, matchKey } from './realm-content'
const byId = new Map(realmQuestions.map(q => [q.id, q]))
const topic = (q: D669Question) => q.topicId ?? q.lessonId ?? q.section
function hash(s: string) {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
export type RotationContext = {
  content: CourseContent
  study: StudyEngine
  questions: ReadonlyMap<string, CourseQuestion>
}
export function rotatedBank(
  state: WorkspaceState,
  rotation: Rotation,
  game: string,
  pool: string[],
  count: number,
  context?: RotationContext,
) {
  // Fresh questions are judged against the study history of the course this game belongs to.
  const { content, study: engine } = context ?? courseParts(gameCourse(game))
  const questions = context?.questions ?? byId
  const attempts = engine.studyFrom(state.progress).attempts
  const unique = new Map<string, D669Question>()
  for (const id of pool) {
    const q = questions.get(id)
    if (q && assessmentEligible(q) && !unique.has(promptKey(q))) unique.set(promptKey(q), q)
  }
  if (
    !Number.isInteger(count) ||
    count < (gameKind(game) === 'scholar-investigation' || gameKind(game) === 'section-sort' ? 2 : 5) ||
    count > 50 ||
    unique.size < count
  )
    throw Error('Not enough distinct eligible questions for this game.')
  const historical = new Map<string, Exposure>()
  for (const [i, a] of attempts.entries()) {
    const q = questions.get(a.question)
    if (!q) continue
    const key = promptKey(q),
      old = historical.get(key)
    historical.set(key, { count: (old?.count ?? 0) + 1, last: i })
  }
  const workshop = state.progress.manipulativePracticeV1
  if (Array.isArray(workshop))
    for (const [i, a] of workshop.entries()) {
      if (!a || typeof a !== 'object' || Array.isArray(a) || typeof a.id !== 'string') continue
      const q = questions.get(a.id)
      if (!q) continue
      const key = promptKey(q),
        old = historical.get(key)
      historical.set(key, { count: (old?.count ?? 0) + 1, last: historical.size + i })
    }
  const prev = new Set(
    (rotation.lastBank[game] ?? []).map(id => {
      const q = questions.get(id)
      return q ? promptKey(q) : id
    }),
  )
  const rank = (q: D669Question) => {
    const k = promptKey(q),
      a = rotation.seen[k],
      b = historical.get(k)
    return {
      count: Math.max(a?.count ?? 0, b?.count ?? 0),
      last: a ? a.last + historical.size : (b?.last ?? -1),
      previous: Number(prev.has(k)),
      tie: hash(game + ':' + rotation.clock + ':' + q.id),
    }
  }
  const concepts = content.conceptEvidence(attempts)
  const transfer = (q: D669Question) => {
    const e = q.conceptId ? concepts.get(q.conceptId) : undefined
    return !!e && (e.missed > 0 || e.correct === 1)
  }
  const candidates = [...unique.values()],
    selected: D669Question[] = [],
    sections = new Map<string, number>()
  while (selected.length < count) {
    const prior = selected[selected.length - 1]
    candidates.sort((a, b) => {
      const x = rank(a),
        y = rank(b)
      return (
        x.count - y.count ||
        x.previous - y.previous ||
        (sections.get(a.section) ?? 0) - (sections.get(b.section) ?? 0) ||
        Number(!!prior && topic(a) === topic(prior)) - Number(!!prior && topic(b) === topic(prior)) ||
        Number(transfer(b)) - Number(transfer(a)) ||
        x.last - y.last ||
        x.tie - y.tie ||
        a.id.localeCompare(b.id)
      )
    })
    const next = candidates.shift()
    if (!next) throw Error('Not enough unique match pairs.')
    selected.push(next)
    sections.set(next.section, (sections.get(next.section) ?? 0) + 1)
    if (gameKind(game) === 'memory-constellation')
      for (let i = candidates.length - 1; i >= 0; i--)
        if (matchKey(candidates[i]) === matchKey(next)) candidates.splice(i, 1)
  }
  // A tiny exhausted pool must still not replay the identical sequence.
  const ids = selected.map(q => q.id),
    last = rotation.lastBank[game]
  if (last && ids.every((id, i) => id === last[i])) ids.push(ids.shift()!)
  return ids
}
export function reserveBank(
  rotation: Rotation,
  game: string,
  ids: string[],
  questions: ReadonlyMap<string, CourseQuestion> = byId,
) {
  for (const id of ids) {
    const q = questions.get(id)
    if (!q) continue
    const k = promptKey(q)
    rotation.seen[k] = { count: (rotation.seen[k]?.count ?? 0) + 1, last: ++rotation.clock }
  }
  rotation.lastBank[game] = [...ids]
}
export function shuffledOptions(q: D669Question, seed: number) {
  const options = [...q.options]
  for (let i = options.length - 1; i > 0; i--) {
    const j = hash(q.id + ':' + seed + ':' + i) % (i + 1)
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  return options
}
