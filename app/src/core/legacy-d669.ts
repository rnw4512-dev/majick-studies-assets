import { questions, assessmentEligible, currentOption } from './d669-content'
import { updateStudy } from './d669-study'
import type { WorkspaceState, Json } from './workspace'
import { object } from './sanctuary'
const byId = new Map(questions.map(q => [q.id, q]))
const independent = new Set(['topic', 'guided-independent-retry', 'independent', 'independent-practice'])
const guided = new Set(['guided', 'guided-practice', 'adaptive-help', 'game-realm-oracle-guided'])
export function mapD669Legacy(state: WorkspaceState) {
  const old = object(state.progress.D669)
  const answers = Array.isArray(old.answers) ? old.answers : []
  if (!Object.hasOwn(state.progress, 'D669')) return
  let mapped = 0,
    independentCount = 0,
    guidedCount = 0
  // Retain every source record in legacy course progress. Only exact evidence is promoted.
  // Never call submitAnswer or award a historical reward.
  const seen = new Set<string>()
  updateStudy(state, study => {
    study.attempts = []
    study.session = null
    for (const raw of answers) {
      const a = object(raw),
        q = typeof a.qid === 'string' ? byId.get(a.qid) : undefined
      // Old backups hold the option wording of their day; read it as the current wording of the same option.
      const chosen = q ? currentOption(q.id, a.chosen) : a.chosen,
        answer = q ? currentOption(q.id, a.answer) : a.answer
      if (
        !q ||
        !assessmentEligible(q) ||
        typeof chosen !== 'string' ||
        !q.options.includes(chosen) ||
        answer !== q.answer ||
        typeof a.correct !== 'boolean' ||
        a.correct !== (chosen === q.answer)
      )
        continue
      const mode = typeof a.mode === 'string' ? a.mode : ''
      const kind =
        a.assisted === true && guided.has(mode)
          ? 'guided'
          : a.assisted === false && independent.has(mode)
            ? 'independent'
            : null
      if (!kind) continue
      const key = JSON.stringify([a.qid, chosen, a.correct, kind, a.at ?? null])
      if (seen.has(key)) continue
      seen.add(key)
      study.attempts.push({ question: q.id, chosen, correct: a.correct, mode: kind })
      mapped++
      if (kind === 'guided') guidedCount++
      else {
        independentCount++
        if (a.correct) state.rewards.receipts['d669:first-correct:' + q.id] = true
      }
    }
  })
  // Suppress new first-correct grants for any verifiable historical correct response
  // with an independent legacy mode, even if its chosen text cannot be promoted.
  for (const raw of answers) {
    const a = object(raw)
    if (
      typeof a.qid === 'string' &&
      byId.has(a.qid) &&
      a.correct === true &&
      a.assisted === false &&
      independent.has(String(a.mode))
    )
      state.rewards.receipts['d669:first-correct:' + a.qid] = true
  }
  // Known historical question IDs are never eligible for a new first-encounter effort reward.
  for (const raw of answers) {
    const a = object(raw)
    if (typeof a.qid === 'string' && byId.has(a.qid)) state.rewards.receipts['d669:first-effort:' + a.qid] = true
  }
  state.extensions.legacyD669Mapping = {
    sourceAnswers: answers.length,
    mapped,
    independent: independentCount,
    guided: guidedCount,
    retainedOnly: answers.length - mapped,
  } satisfies Json
}
