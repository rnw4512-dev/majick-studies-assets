// Private scholar-owned course packs, stored separately from learning attempts.
// Import UI calls confirmation inside a revision-checked workspace transaction.
import type { Json, WorkspaceState } from '../workspace'
import { previewCoursePack, type CoursePackV1, type PackIssue } from './pack-import'
import { createPackRuntime } from './pack-runtime'

const KEY = 'importedCoursePacksV1'
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export function readPackCatalog(state: WorkspaceState) {
  const raw = state.materials[KEY]
  const packs = new Map<string, CoursePackV1>()
  const issues: PackIssue[] = []
  if (raw === undefined) return { packs, issues }
  if (!isObject(raw))
    return { packs, issues: [{ path: KEY, reason: 'Stored catalog is unreadable; preserve it for recovery.' }] }
  for (const [id, value] of Object.entries(raw)) {
    const preview = previewCoursePack(value)
    if (!preview.valid || !preview.pack || preview.pack.id !== id) {
      issues.push({ path: KEY + '.' + id, reason: 'Existing pack could not be verified. Keep the original data.' })
      continue
    }
    packs.set(id, preview.pack)
  }
  return { packs, issues }
}

export function stagePackImport(state: WorkspaceState, candidate: unknown) {
  const { packs, issues } = readPackCatalog(state)
  if (issues.length) return { issues, staged: undefined }
  const prior = isObject(candidate) && typeof candidate.id === 'string' ? packs.get(candidate.id) : undefined
  const preview = previewCoursePack(candidate, prior)
  if (!preview.valid || !preview.pack) return { issues: preview.issues, staged: undefined }
  const runtime = createPackRuntime(preview.pack, prior)
  if (!runtime.runtime) return { issues: runtime.issues, staged: undefined }
  return {
    issues: [],
    staged: {
      pack: preview.pack,
      // The full snapshot compares the prior pack at confirmation, not a timestamp
      // that could be stale or a future course's study attempts.
      previous: prior ? JSON.stringify(prior) : null,
      addedQuestions: preview.addedQuestions,
    },
  }
}
type Staged = NonNullable<ReturnType<typeof stagePackImport>['staged']>

/** Explicit user review is required. This does not prove authorship: the human
 * reviewer must verify that the practice is independently authored. */
export function confirmPackImport(state: WorkspaceState, staged: Staged, approval: boolean) {
  if (!approval) return { applied: false, reason: 'Review and approve the original material first.' }
  const current = stagePackImport(state, staged.pack)
  if (!current.staged) return { applied: false, reason: current.issues.map(i => i.reason).join(' ') }
  if (current.staged.previous !== staged.previous)
    return { applied: false, reason: 'The course pack changed. Preview again.' }
  const raw = state.materials[KEY]
  state.materials[KEY] = {
    ...(isObject(raw) ? (raw as Record<string, Json>) : {}),
    [current.staged.pack.id]: current.staged.pack as unknown as Json,
  }
  return { applied: true, reason: '' }
}
