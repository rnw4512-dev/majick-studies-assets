import type { WorkspaceState } from './workspace'
import { adaptivePool } from './adaptive-learning'
import { d670Questions } from './d670-course'
import { assessmentEligible } from './course/content'
// One Grimoire for every course: pins may name any course's practice question.
const ids = new Set([...adaptivePool, ...d670Questions.filter(assessmentEligible)].map(q => q.id))
export function readGrimoire(s: WorkspaceState): { notes: string; pins: string[] } {
  const raw = s.journal.scholarGrimoireV1
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { notes: '', pins: [] }
  return {
    notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 12000) : '',
    pins: Array.isArray(raw.pins)
      ? [...new Set(raw.pins.filter((v): v is string => typeof v === 'string' && ids.has(v)))]
      : [],
  }
}
export function saveGrimoire(s: WorkspaceState, value: { notes: string; pins: string[] }) {
  if (
    typeof value.notes !== 'string' ||
    value.notes.length > 12000 ||
    !Array.isArray(value.pins) ||
    value.pins.some(id => !ids.has(id))
  )
    throw Error('Invalid grimoire')
  s.journal.scholarGrimoireV1 = { notes: value.notes, pins: [...new Set(value.pins)] }
}

// Private courses keep their own notes and pins; the shared legacy record is
// deliberately unchanged. Only validated questions in this course may be pinned.
export function createPrivateGrimoire(key: string, questionIds: readonly string[]) {
  const allowed = new Set(questionIds)
  function read(state: WorkspaceState) {
    const raw = state.journal[key]
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { notes: '', pins: [] }
    return {
      notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 12000) : '',
      pins: Array.isArray(raw.pins)
        ? [...new Set(raw.pins.filter((v): v is string => typeof v === 'string' && allowed.has(v)))]
        : [],
    }
  }
  function save(state: WorkspaceState, value: { notes: string; pins: string[] }) {
    if (
      typeof value.notes !== 'string' ||
      value.notes.length > 12000 ||
      !Array.isArray(value.pins) ||
      value.pins.some(id => !allowed.has(id))
    )
      throw Error('Invalid private grimoire')
    state.journal[key] = { notes: value.notes, pins: [...new Set(value.pins)] }
  }
  return { read, save }
}
export type PrivateGrimoire = ReturnType<typeof createPrivateGrimoire>
