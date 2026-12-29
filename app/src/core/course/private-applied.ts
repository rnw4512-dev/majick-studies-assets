// Private course applied evidence. Uses existing workshop UI and reward receipts;
// keeps an append-only-course-specific latest/first response ledger independent
// of the shared bounded workshop history. Reading reports never writes saves.
import type { JsonObject, WorkspaceState } from '../workspace'
import type { CoursePackV1 } from './pack-import'
import type { PackDecision } from './applied-pack'
import { runtimeArchitect, runtimeDecision } from './applied-pack'
import type { Decision } from '../games/decision-engine'
import { QUICK_RECHECK_WINDOW, type FormativeItem } from '../games/game-learning'
import { belongsToLesson } from './content'
import { promptKey } from '../games/rotation'
import { readPlan } from '../lesson-architect'
import { planningFormative } from './applied-formative'
import { createPrivateRehearsal } from './private-rehearsal'

type Result = 'correct' | 'miss' | 'repair'
type Attempt = { choice: string; at: number; result: Result }
type Coached = { choice: string; at: number }
type Entry = { guided: boolean; first?: Attempt; latest?: Attempt; lastGap?: number; coached?: Coached }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const time = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

export function createPrivateApplied(pack: CoursePackV1) {
  const cases = pack.applied?.decisions ?? []
  const rehearsal = createPrivateRehearsal(pack)
  const byId = new Map(cases.map(q => [q.id, q]))
  const key = 'imported:' + pack.id.toLowerCase() + ':decisionEvidenceV1'
  const architect = pack.applied?.architect ? runtimeArchitect(pack.id, pack.applied.architect) : undefined
  const banks = {
    diagnosis: cases.filter(q => q.workshop === 'diagnosis').map(q => runtimeDecision(pack.id, q)),
    council: cases.filter(q => q.workshop === 'council').map(q => runtimeDecision(pack.id, q)),
  }
  const validAttempt = (v: unknown, q: PackDecision): v is Attempt =>
    object(v) &&
    Object.keys(v).every(k => ['choice', 'at', 'result'].includes(k)) &&
    typeof v.choice === 'string' &&
    q.options.includes(v.choice) &&
    time(v.at) &&
    (v.choice === q.answer ? v.result === 'correct' || v.result === 'repair' : v.result === 'miss')
  function read(state: WorkspaceState): Record<string, Entry> {
    const raw = state.progress[key]
    if (raw === undefined) return {}
    if (!object(raw)) throw Error('Unreadable applied evidence; existing checkpoint preserved.')
    for (const [id, value] of Object.entries(raw)) {
      const q = byId.get(id)
      if (
        !q ||
        !object(value) ||
        typeof value.guided !== 'boolean' ||
        !Object.keys(value).every(k => ['guided', 'first', 'latest', 'lastGap', 'coached'].includes(k)) ||
        (value.first !== undefined && !validAttempt(value.first, q)) ||
        (value.latest !== undefined && !validAttempt(value.latest, q)) ||
        !value.first !== !value.latest ||
        (validAttempt(value.first, q) && validAttempt(value.latest, q) && value.first.at > value.latest.at) ||
        (value.lastGap !== undefined && !time(value.lastGap)) ||
        (value.coached !== undefined &&
          (!object(value.coached) ||
            !q.application ||
            !time(value.coached.at) ||
            typeof value.coached.choice !== 'string' ||
            !q.application.options.includes(value.coached.choice)))
      )
        throw Error('Unreadable applied evidence; existing checkpoint preserved.')
    }
    return raw as Record<string, Entry>
  }
  function write(state: WorkspaceState, id: string, entry: Entry) {
    const ledger = read(state)
    state.progress[key] = { ...ledger, [id]: entry } as unknown as JsonObject
  }
  function record(state: WorkspaceState, id: string, choice: string, independent: boolean, now = Date.now()) {
    const q = byId.get(id)
    if (!q || !q.options.includes(choice) || !time(now)) throw Error('Invalid reviewed decision.')
    const old = read(state)[id] ?? { guided: false }
    if (!independent) return write(state, id, { ...old, guided: true })
    if (old.latest && now < old.latest.at) throw Error('Clock moved backwards; existing evidence protected.')
    const correct = choice === q.answer
    const recentGap = old.lastGap !== undefined && now >= old.lastGap && now - old.lastGap < QUICK_RECHECK_WINDOW
    const result: Result = !correct ? 'miss' : recentGap ? 'repair' : 'correct'
    const attempt = { choice, result, at: now }
    write(state, id, {
      ...old,
      first: old.first ?? attempt,
      latest: attempt,
      ...(result !== 'correct' ? { lastGap: now } : {}),
    })
  }
  function recordCoached(state: WorkspaceState, id: string, choice: string, now = Date.now()) {
    const q = byId.get(id)
    if (!q?.application?.options.includes(choice) || !time(now)) throw Error('Invalid coached application.')
    const old = read(state)[id]
    if (!old) throw Error('Complete the decision first.')
    write(state, id, { ...old, coached: { choice, at: now } })
  }
  // Private-only guard: unlike the legacy forgiving reader, never replace a
  // damaged existing checkpoint by a newly initialized round.
  function assertCheckpoint(state: WorkspaceState, checkpoint: string, bank: readonly Decision[]) {
    read(state)
    const all = state.progress.workshopCheckpointsV1
    if (all === undefined) return
    if (!object(all)) throw Error('Unreadable workshop checkpoints.')
    const raw = all[checkpoint]
    if (raw === undefined) return
    if (
      !object(raw) ||
      !Array.isArray(raw.order) ||
      !raw.order.length ||
      new Set(raw.order).size !== raw.order.length ||
      !raw.order.every(id => bank.some(q => q.id === id)) ||
      typeof raw.cursor !== 'number' ||
      !Number.isInteger(raw.cursor) ||
      raw.cursor < 0 ||
      raw.cursor > raw.order.length ||
      typeof raw.score !== 'number' ||
      !Number.isInteger(raw.score) ||
      raw.score < 0 ||
      raw.score > raw.order.length ||
      typeof raw.checked !== 'boolean' ||
      typeof raw.independent !== 'boolean' ||
      !Array.isArray(raw.opened) ||
      typeof raw.choice !== 'string'
    )
      throw Error('Unreadable decision checkpoint.')
    const currentId = raw.order[raw.cursor]
    const q = bank.find(q => q.id === currentId)
    if (!q && (raw.checked || raw.choice || raw.opened.length)) throw Error('Unreadable completed checkpoint.')
    if (
      new Set(raw.opened).size !== raw.opened.length ||
      !raw.opened.every(
        i => typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < (q?.evidence?.length ?? 0),
      ) ||
      (raw.choice !== '' && !q?.options.includes(raw.choice)) ||
      (raw.checked && (!raw.choice || raw.opened.length !== (q?.evidence?.length ?? 0))) ||
      (raw.applicationChoice !== undefined &&
        (typeof raw.applicationChoice !== 'string' ||
          (!!raw.applicationChoice && (!raw.checked || !q?.application?.options.includes(raw.applicationChoice))))) ||
      (raw.applicationChecked !== undefined &&
        (typeof raw.applicationChecked !== 'boolean' || (raw.applicationChecked && !raw.applicationChoice)))
    )
      throw Error('Unreadable decision checkpoint.')
  }
  function report(
    state: WorkspaceState,
    items: readonly FormativeItem[],
    now = Date.now(),
    exposed: ReadonlySet<string> = new Set(),
  ) {
    let ledger: Record<string, Entry> = {}
    let unreadable = false
    try {
      ledger = read(state)
    } catch {
      unreadable = true
    }
    const plan = architect ? readPlan(architect, state.progress) : undefined
    const stages = plan && plan.status !== 'unreadable' ? plan.plan.stages : undefined
    const rehearsals = rehearsal.report(state)
    const rows = pack.sections.flatMap(section =>
      section.lessons.map(lesson => {
        const questions = items.filter(i => belongsToLesson(i.question, lesson))
        const decisions = cases
          .filter(q => q.lessonId === lesson.id)
          .map(q => {
            const e = ledger[q.id],
              latest = e?.latest && e.latest.at <= now ? e.latest : undefined
            return {
              id: q.id,
              prompt: q.prompt,
              concept: q.conceptId,
              workshop: q.workshop,
              result: latest?.result ?? (e?.guided ? 'guided' : 'unseen'),
              first: e?.first && e.first.at <= now ? e.first.result : undefined,
              choice: latest?.choice,
              review:
                latest && latest.result !== 'correct'
                  ? (q.distractorRationales?.[q.options.indexOf(latest.choice)] ?? q.why)
                  : undefined,
              coached:
                e?.coached && e.coached.at <= now
                  ? e.coached.choice === q.application?.answer
                    ? 'correct'
                    : 'miss'
                  : undefined,
            }
          })
        const planning = (pack.applied?.architect?.steps ?? []).flatMap((step, i) => {
          if (step.lessonId !== lesson.id) return []
          const s = stages?.[i]
          const first = s?.choices[0],
            latest = s?.choices.at(-1)
          return [
            {
              id: step.id,
              title: step.title,
              concept: step.conceptId,
              result:
                latest === undefined
                  ? 'unseen'
                  : latest !== step.answer
                    ? 'miss'
                    : first === step.answer
                      ? 'correct'
                      : 'repair',
              drafted: !!s?.draft.trim(),
            },
          ]
        })
        const rehearsed = rehearsals.items.filter(s => s.lessonId === lesson.id)
        const gaps = new Set(
          [...decisions, ...planning]
            .filter(x => x.result === 'miss' || x.result === 'repair')
            .map(x => x.concept)
            .concat(
              rehearsals.unreadable
                ? []
                : rehearsed.filter(s => ['miss', 'repair', 'guided'].includes(s.result)).map(s => s.conceptId),
            ),
        )
        const related = questions
          .filter(
            x =>
              x.result === 'unseen' &&
              !!x.question.conceptId &&
              gaps.has(x.question.conceptId) &&
              !exposed.has(promptKey(x.question)) &&
              pack.questions.some(q => q.id === x.question.id),
          )
          .map(x => x.question)
          .slice(0, 3)
        const count = (a: readonly { result: string }[]) => ({
          total: a.length,
          correct: a.filter(x => x.result === 'correct').length,
          missed: a.filter(x => x.result === 'miss').length,
          recheck: a.filter(x => x.result === 'repair').length,
          guided: a.filter(x => x.result === 'guided').length,
          unseen: a.filter(x => x.result === 'unseen').length,
        })
        return {
          id: lesson.id!,
          title: lesson.title,
          section: section.title,
          objective: lesson.learningObjective,
          concepts: [
            ...new Set([
              ...questions.map(q => q.question.conceptId).filter((x): x is string => !!x),
              ...decisions.map(q => q.concept),
              ...planning.map(q => q.concept),
              ...rehearsed.map(q => q.conceptId),
            ]),
          ],
          knowledge: count(questions),
          decisions: {
            ...count(decisions),
            firstRecorded: decisions.filter(d => d.first !== undefined).length,
            firstCorrect: decisions.filter(d => d.first === 'correct').length,
          },
          planning: count(planning),
          rehearsal: count(rehearsed),
          relatedPractice: related,
          decisionItems: decisions,
          planningItems: planning,
          drafts: planning.filter(s => s.drafted).length,
        }
      }),
    )
    return {
      rows,
      unreadable,
      rehearsalUnreadable: rehearsals.unreadable,
      rehearsalCriteria: rehearsals.rows,
      planningUnreadable: plan?.status === 'unreadable',
      planningSummary: architect ? planningFormative(architect, state.progress) : undefined,
    }
  }
  return { banks, architect, read, record, recordCoached, assertCheckpoint, report }
}
export type PrivateApplied = ReturnType<typeof createPrivateApplied>
