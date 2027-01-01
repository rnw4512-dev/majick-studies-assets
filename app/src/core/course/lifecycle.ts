// Course lifecycle is learner-owned planning metadata, not assessment evidence.
// Never change a course's content, progress, rewards or current selection here.
import { studyCourses, isCourseId } from '../course-ids'
import type { WorkspaceState } from '../workspace'
import { readPackCatalog } from './pack-catalog'

export const lifecycleKey = 'courseLifecycleV2'
const legacyLifecycleKey = 'courseLifecycleV1'
export const courseStatuses = ['active', 'paused', 'passed'] as const
export type CourseStatus = (typeof courseStatuses)[number]
export type CourseEntry = { id: string; title: string; status: CourseStatus; imported: boolean }

const validStatus = (v: unknown): v is CourseStatus => courseStatuses.some(s => s === v)
const validId = (v: string) => /^[A-Z][A-Z0-9]{2,15}$/.test(v)

export function readCourseLifecycle(state: WorkspaceState) {
  const legacy = state.settings[lifecycleKey] === undefined
  const raw = legacy ? state.settings[legacyLifecycleKey] : state.settings[lifecycleKey]
  const statuses = new Map<string, CourseStatus>()
  let issue = ''
  if (raw !== undefined) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      issue = 'Saved course statuses are unreadable. Preserve the archive for recovery.'
    } else {
      for (const [id, value] of Object.entries(raw)) {
        if (!validId(id) || !validStatus(value)) {
          issue = 'Saved course statuses are unreadable. Preserve the archive for recovery.'
          break
        }
        // Legacy D669 was the completed D668 course. Leave its old record untouched.
        if (legacy && id === 'D669') continue
        statuses.set(id, value)
      }
    }
  }
  if (issue) statuses.clear()
  const catalog = readPackCatalog(state)
  const entries: CourseEntry[] = [
    ...studyCourses.map(c => ({
      id: c.id,
      title: c.title,
      imported: c.id === 'D669' && catalog.packs.has(c.id),
      status: statuses.get(c.id) ?? ('completed' in c && c.completed ? ('passed' as const) : ('active' as const)),
    })),
    ...[...catalog.packs.values()]
      .filter(p => !isCourseId(p.id))
      .map(p => ({
        id: p.id,
        title: p.title,
        imported: true,
        status: statuses.get(p.id) ?? ('active' as const),
      })),
  ]
  return { entries, issue, catalogIssues: catalog.issues, statuses }
}

/** Compare-and-set plus explicit confirmation; caller also checks workspace revision.
 * Unknown but valid metadata is preserved in case the associated pack is restored.
 * Passed means the learner reported passing, never automatic OA/PA certification. */
export function setCourseStatus(
  state: WorkspaceState,
  id: string,
  expected: CourseStatus,
  next: CourseStatus,
  confirmed: boolean,
) {
  const current = readCourseLifecycle(state)
  if (current.issue) return { applied: false, reason: current.issue }
  if (!confirmed || !validStatus(next)) return { applied: false, reason: 'Confirm a valid course status first.' }
  const entry = current.entries.find(c => c.id === id)
  if (!entry) return { applied: false, reason: 'That course is unavailable.' }
  if (entry.status !== expected) return { applied: false, reason: 'Course status changed. Review it again.' }
  if (entry.status === next) return { applied: false, reason: 'That status is already saved.' }
  state.settings[lifecycleKey] = {
    ...Object.fromEntries(current.statuses),
    [id]: next,
  }
  return { applied: true, reason: '' }
}
