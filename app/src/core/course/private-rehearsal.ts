// Formative rehearsal evidence: never treat coached retries or self-reported
// writing as independent knowledge, an official PA grade, or a study attempt.
import type { JsonObject, WorkspaceState } from '../workspace'
import { recordWorkshop } from '../games/workshop-rewards'
import type { CoursePackV1 } from './pack-import'
import type { PracticeStep } from './rehearsal-pack'

type Response = { choice: string; at: number }
type Entry = { coached: boolean; first?: Response; latest?: Response; independentFirst?: boolean; reflection?: string }
type Ledger = Record<string, Entry>
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const timestamp = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const validResponse = (v: unknown, step: PracticeStep): v is Response =>
  object(v) &&
  Object.keys(v).every(k => k === 'choice' || k === 'at') &&
  typeof v.choice === 'string' &&
  step.options.includes(v.choice) &&
  timestamp(v.at)
const limit = 4000

export function createPrivateRehearsal(pack: CoursePackV1) {
  const scenarios = pack.applied?.rehearsals ?? []
  const criteria = pack.applied?.criteria ?? []
  const steps = scenarios.flatMap(r => r.steps)
  const byId = new Map(steps.map(s => [s.id, s]))
  const key = 'imported:' + pack.id.toLowerCase() + ':rehearsalEvidenceV1'
  function read(state: WorkspaceState): Ledger {
    const raw = state.progress[key]
    if (raw === undefined) return {}
    if (!object(raw)) throw Error('Unreadable rehearsal checkpoint; existing evidence preserved.')
    for (const [id, e] of Object.entries(raw)) {
      const step = byId.get(id)
      if (
        !step ||
        !object(e) ||
        !Object.keys(e).every(k => ['coached', 'first', 'latest', 'independentFirst', 'reflection'].includes(k)) ||
        typeof e.coached !== 'boolean' ||
        (e.first !== undefined && !validResponse(e.first, step)) ||
        (e.latest !== undefined && !validResponse(e.latest, step)) ||
        !!e.first !== !!e.latest ||
        (e.first === undefined ? e.independentFirst !== undefined : typeof e.independentFirst !== 'boolean') ||
        (e.independentFirst === false && !e.coached) ||
        (validResponse(e.first, step) &&
          validResponse(e.latest, step) &&
          (e.latest.at < e.first.at || (e.first.choice === step.answer && e.latest.choice !== step.answer))) ||
        (e.reflection !== undefined &&
          (!step.reflectionPrompt ||
            !e.first ||
            typeof e.reflection !== 'string' ||
            !e.reflection.trim() ||
            e.reflection.length > limit))
      )
        throw Error('Unreadable rehearsal checkpoint; existing evidence preserved.')
    }
    return raw as Ledger
  }
  function write(state: WorkspaceState, id: string, entry: Entry) {
    if (!byId.has(id)) throw Error('Unknown rehearsal step.')
    const ledger = read(state)
    state.progress[key] = { ...ledger, [id]: entry } as unknown as JsonObject
  }
  function coach(state: WorkspaceState, id: string) {
    const old = read(state)[id] ?? { coached: false }
    // Once guidance has been requested this prompt is exposed; reloading cannot make it fresh.
    write(state, id, { ...old, coached: true })
  }
  function answer(state: WorkspaceState, id: string, choice: string, at = Date.now()) {
    const step = byId.get(id)
    if (!step || !step.options.includes(choice) || !timestamp(at)) throw Error('Invalid rehearsal response.')
    const old = read(state)[id] ?? { coached: false }
    if (old.latest?.choice === step.answer || (old.latest && at < old.latest.at))
      throw Error('This response is already complete or its timestamp is invalid.')
    const first = !old.first
    const independent = first && !old.coached
    const response = { choice, at }
    write(state, id, {
      ...old,
      first: old.first ?? response,
      latest: response,
      independentFirst: first ? independent : old.independentFirst,
    })
    // Only a genuinely uncoached first decision earns independent rewards. Repairs
    // are retained in the private ledger without granting repeat/assisted rewards.
    const reward = recordWorkshop(state, id, choice === step.answer, independent, at)
    if (!independent) reward.message = 'Supported practice saved. Try an unseen rehearsal for independent rewards.'
    else if (choice !== step.answer)
      reward.message = 'Independent gap saved. Repair this response, then try an unseen rehearsal for rewards.'
    return reward
  }
  function reflect(state: WorkspaceState, id: string, draft: string) {
    const step = byId.get(id)
    const old = read(state)[id]
    if (!step?.reflectionPrompt || !old?.first || !draft.trim() || draft.length > limit)
      throw Error('Respond to the scenario before saving a reflection.')
    write(state, id, { ...old, reflection: draft.trim() })
  }
  function report(state: WorkspaceState) {
    let ledger: Ledger = {},
      unreadable = false
    try {
      ledger = read(state)
    } catch {
      unreadable = true
    }
    const items = scenarios.flatMap(r =>
      r.steps.map(step => {
        const e = ledger[step.id]
        const result = !e?.latest
          ? e?.coached
            ? 'guided'
            : 'unseen'
          : !e.independentFirst
            ? 'guided'
            : e.latest.choice !== step.answer
              ? 'miss'
              : e.first?.choice === step.answer
                ? 'correct'
                : 'repair'
        return {
          ...step,
          scenarioId: r.id,
          result,
          firstIndependent: e?.independentFirst === true,
          firstCorrect: e?.independentFirst === true && e.first?.choice === step.answer,
          reflected: !!e?.reflection,
        }
      }),
    )
    const rows = criteria.map(c => {
      const linked = items.filter(s => s.criterionIds.includes(c.id))
      return {
        ...c,
        items: linked,
        total: linked.length,
        correct: linked.filter(s => s.result === 'correct').length,
        missed: linked.filter(s => s.result === 'miss').length,
        repaired: linked.filter(s => s.result === 'repair').length,
        guided: linked.filter(s => s.result === 'guided').length,
        unseen: linked.filter(s => s.result === 'unseen').length,
        reflected: linked.filter(s => s.reflected).length,
      }
    })
    return { unreadable, items, rows }
  }
  return { scenarios, criteria, read, coach, answer, reflect, report }
}
export type PrivateRehearsal = ReturnType<typeof createPrivateRehearsal>
