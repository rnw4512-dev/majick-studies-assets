// Private supplements for installed courses, including compiled D668/D670 and the new D669.
// Reading or reviewing a note is never assessed mastery or an RPG reward.
import type { Json, WorkspaceState } from '../workspace'
import { readCourseLifecycle } from './lifecycle'

export const notebookKey = 'courseNotebookV1'
const MAX_BYTES = 2 * 1024 * 1024
const MAX_NOTES = 500
export type RecallCard = { prompt: string; answer: string }
export type NoteDraft = {
  section: string
  lesson: string
  topic: string
  source: string
  notes: string
  recall: RecallCard[]
}
export type CourseNote = NoteDraft & {
  id: string
  course: string
  createdAt: string
  reviewedAt: string | null
  archived: boolean
}
type Shelf = { notes: CourseNote[] }
type Outcome = { applied: boolean; reason: string }
const fail = (reason: string): Outcome => ({ applied: false, reason })
const ok: Outcome = { applied: true, reason: '' }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const keys = (v: Record<string, unknown>, allowed: string[]) => Object.keys(v).every(k => allowed.includes(k))
const text = (v: unknown, max: number, required = false): v is string =>
  typeof v === 'string' && v.length <= max && (!required || !!v.trim())
const courseId = (v: unknown): v is string => typeof v === 'string' && /^[A-Z][A-Z0-9]{2,15}$/.test(v)
const iso = (v: unknown): v is string =>
  typeof v === 'string' && Number.isFinite(Date.parse(v)) && new Date(Date.parse(v)).toISOString() === v
const size = (v: unknown) => new TextEncoder().encode(JSON.stringify(v)).length
const fields = ['section', 'lesson', 'topic', 'source', 'notes', 'recall']
const normalize = (v: unknown): NoteDraft | undefined => {
  if (!object(v) || !keys(v, fields)) return undefined
  if (!text(v.section, 160, true) || !text(v.lesson, 160, true) || !text(v.notes, 20000, true)) return undefined
  if (!text(v.topic ?? '', 160) || !text(v.source ?? '', 600)) return undefined
  const recall = v.recall ?? []
  if (!Array.isArray(recall) || recall.length > 30) return undefined
  const cards: RecallCard[] = []
  const seen = new Set<string>()
  for (const card of recall) {
    if (
      !object(card) ||
      !keys(card, ['prompt', 'answer']) ||
      !text(card.prompt, 600, true) ||
      !text(card.answer, 1800, true)
    )
      return undefined
    const prompt = card.prompt.trim()
    const key = prompt.toLowerCase().replace(/\s+/g, ' ')
    if (seen.has(key)) return undefined
    seen.add(key)
    cards.push({ prompt, answer: card.answer.trim() })
  }
  return {
    section: v.section.trim(),
    lesson: v.lesson.trim(),
    topic: String(v.topic ?? '').trim(),
    source: String(v.source ?? '').trim(),
    notes: v.notes.trim(),
    recall: cards,
  }
}
function parseShelf(raw: unknown): Shelf {
  if (raw === undefined) return { notes: [] }
  if (
    !object(raw) ||
    !keys(raw, ['notes']) ||
    !Array.isArray(raw.notes) ||
    raw.notes.length > MAX_NOTES ||
    size(raw) > MAX_BYTES
  )
    throw Error('Invalid notebook')
  const seen = new Set<string>()
  const notes: CourseNote[] = []
  for (const row of raw.notes) {
    if (
      !object(row) ||
      !keys(row, [...fields, 'id', 'course', 'createdAt', 'reviewedAt', 'archived']) ||
      typeof row.id !== 'string' ||
      !/^note-[1-9]\d{0,8}$/.test(row.id) ||
      seen.has(row.id) ||
      !courseId(row.course) ||
      !iso(row.createdAt) ||
      (row.reviewedAt !== null && (!iso(row.reviewedAt) || row.reviewedAt < row.createdAt)) ||
      typeof row.archived !== 'boolean'
    )
      throw Error('Invalid notebook row')
    const draft = normalize({
      section: row.section,
      lesson: row.lesson,
      topic: row.topic,
      source: row.source,
      notes: row.notes,
      recall: row.recall,
    })
    if (!draft) throw Error('Invalid note content')
    seen.add(row.id)
    notes.push({
      ...draft,
      id: row.id,
      course: row.course,
      createdAt: row.createdAt,
      reviewedAt: row.reviewedAt,
      archived: row.archived,
    })
  }
  return { notes }
}
export function readCourseNotebook(state: WorkspaceState): { notes: CourseNote[]; issue: string } {
  try {
    return { ...parseShelf(state.materials[notebookKey]), issue: '' }
  } catch {
    return {
      notes: [],
      issue: 'Course notebook could not be verified. Preserve your Scholar’s Archive; no notes were changed.',
    }
  }
}
export function parseNoteBatch(input: string): { drafts: NoteDraft[]; issue: string } {
  if (new TextEncoder().encode(input).length > MAX_BYTES)
    return { drafts: [], issue: 'Use a batch smaller than 2 MiB.' }
  try {
    const raw: unknown = JSON.parse(input)
    if (!Array.isArray(raw) || raw.length < 1 || raw.length > 50)
      throw Error('Paste a JSON array containing 1–50 notes.')
    const drafts = raw.map((row, i) => {
      const draft = normalize(row)
      if (!draft) throw Error('Note ' + (i + 1) + ' has missing or invalid fields or repeated recall prompts.')
      return draft
    })
    return { drafts, issue: '' }
  } catch (error) {
    return { drafts: [], issue: error instanceof Error ? error.message : 'Invalid notes JSON.' }
  }
}
function write(state: WorkspaceState, notes: CourseNote[]): Outcome {
  const next = { notes }
  try {
    parseShelf(next)
  } catch {
    return fail('Notebook capacity or validation limit reached. Existing notes are unchanged.')
  }
  state.materials[notebookKey] = next as unknown as Json
  return ok
}
export function appendCourseNotes(
  state: WorkspaceState,
  course: string,
  candidates: unknown[],
  confirmed: boolean,
  at = new Date().toISOString(),
): Outcome {
  if (!confirmed || !iso(at) || !courseId(course)) return fail('Review and confirm your own notes first.')
  const lifecycle = readCourseLifecycle(state)
  if (lifecycle.issue || !lifecycle.entries.some(c => c.id === course)) return fail('Choose an available course.')
  const { notes, issue } = readCourseNotebook(state)
  if (issue) return fail(issue)
  if (!Array.isArray(candidates) || candidates.length < 1 || candidates.length > 50)
    return fail('Add 1–50 notes at a time.')
  let n = notes.reduce((max, row) => Math.max(max, Number(row.id.slice(5))), 0)
  const next = [...notes]
  for (const candidate of candidates) {
    const draft = normalize(candidate)
    if (!draft) return fail('Enter a section, lesson and notes. Recall cards must have distinct prompts and answers.')
    if (
      next.some(
        row =>
          row.course === course &&
          JSON.stringify(fields.map(k => row[k as keyof NoteDraft])) ===
            JSON.stringify(fields.map(k => draft[k as keyof NoteDraft])),
      )
    )
      return fail('An identical note already exists for this course. Restore it if archived.')
    next.push({ ...draft, id: 'note-' + ++n, course, createdAt: at, reviewedAt: null, archived: false })
  }
  return write(state, next)
}
export function reviewCourseNote(
  state: WorkspaceState,
  course: string,
  id: string,
  at = new Date().toISOString(),
): Outcome {
  const { notes, issue } = readCourseNotebook(state)
  if (issue) return fail(issue)
  const row = notes.find(n => n.id === id && n.course === course && !n.archived)
  if (!row || !iso(at) || at < row.createdAt || (row.reviewedAt && at < row.reviewedAt))
    return fail('This note cannot be reviewed.')
  return write(
    state,
    notes.map(n => (n.id === id ? { ...n, reviewedAt: at } : n)),
  )
}
export function archiveCourseNote(state: WorkspaceState, course: string, id: string, archived: boolean): Outcome {
  const { notes, issue } = readCourseNotebook(state)
  if (issue) return fail(issue)
  if (typeof archived !== 'boolean' || !notes.some(n => n.id === id && n.course === course))
    return fail('That note is no longer available.')
  return write(
    state,
    notes.map(n => (n.id === id ? { ...n, archived } : n)),
  )
}
export function notebookOverview(state: WorkspaceState, course: string) {
  const { notes, issue } = readCourseNotebook(state)
  const rows = notes.filter(n => n.course === course && !n.archived)
  return {
    issue,
    notes: rows.length,
    unseen: rows.filter(n => n.reviewedAt === null).length,
    cards: rows.reduce((sum, n) => sum + n.recall.length, 0),
  }
}
