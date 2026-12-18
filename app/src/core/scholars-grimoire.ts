import type { WorkspaceState } from './workspace'
import { adaptivePool } from './adaptive-learning'
const ids = new Set(adaptivePool.map(q => q.id))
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
