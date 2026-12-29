// Existing applied activities are formative evidence, not scored PA submissions.
// Keep each activity format's own unit; never add these counts to OA questions.
import type { WorkspaceState } from '../workspace'
import { readRecord, type Rehearsal } from '../pa-rehearsal'
import { readPlan, planSummary, type LessonArchitect } from '../lesson-architect'

type Outcome = 'correct' | 'miss' | 'repair'
export function rehearsalFormative(rehearsal: Rehearsal, progress: WorkspaceState['progress']) {
  return [rehearsal, ...(rehearsal.practiceTracks ?? [])].map(track => {
    const record = readRecord(track, progress)
    const latest = new Map<string, Outcome>()
    const guided = new Set<string>()
    const labels = new Map<string, string>()
    for (const session of [...record.history, ...(record.current ? [record.current] : [])]) {
      const steps = track.steps(session.word)
      const within = new Map<number, { first: boolean; last: boolean }>()
      for (const a of session.attempts) {
        const step = steps[a.step]
        if (
          !step ||
          a.word !== session.word ||
          a.mode !== session.mode ||
          !Number.isInteger(a.choice) ||
          a.choice < 0 ||
          a.choice >= step.options.length ||
          a.correct !== (a.choice === step.answer)
        )
          continue
        const correct = a.choice === step.answer
        const p = within.get(a.step)
        within.set(a.step, { first: p?.first ?? correct, last: correct })
      }
      for (const [i, a] of within) {
        const key = session.word + ':' + i
        labels.set(key, steps[i].title + ' — ' + session.word)
        if (session.mode === 'guided') guided.add(key)
        else latest.set(key, !a.last ? 'miss' : a.first ? 'correct' : 'repair')
      }
    }
    const items = [...latest]
    return {
      key: track.key,
      title: track.title,
      correct: items.filter(([, r]) => r === 'correct').length,
      missed: items.filter(([, r]) => r === 'miss').length,
      recheck: items.filter(([, r]) => r === 'repair').length,
      independent: items.length,
      guided: [...guided].filter(k => !latest.has(k)).length,
      gaps: items.filter(([, r]) => r !== 'correct').map(([k, r]) => ({ title: labels.get(k)!, result: r })),
    }
  })
}

export function planningFormative(architect: LessonArchitect, progress: WorkspaceState['progress']) {
  const record = readPlan(architect, progress)
  if (record.status === 'unreadable') return undefined
  const summary = planSummary(architect, record.plan)
  const corrected = record.plan.stages.filter(
    (s, i) => s.choices.length > 1 && s.choices.at(-1) === architect.steps[i].answer,
  ).length
  const missed = record.plan.stages.filter(
    (s, i) => s.choices.length && s.choices.at(-1) !== architect.steps[i].answer,
  ).length
  return { ...summary, corrected, missed }
}
