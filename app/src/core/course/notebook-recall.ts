// Private, self-rated retrieval practice over explicitly reviewed notebook cards.
// Never write academic study attempts, OA readiness, game evidence or rewards.
import type { Course } from '../courses'
import type { Json, WorkspaceState } from '../workspace'
import { readCourseNotebook, type CourseNote, type RecallCard } from './course-notebook'

export const notebookRecallKey = 'notebookRecallV1'
export const recallRatings = ['again', 'partial', 'recalled'] as const
export type RecallRating = (typeof recallRatings)[number]
const DAY = 86400000
const INTERVALS = [1, 3, 7, 14, 30] as const
const MAX_TIME = 8640000000000000
const LIMIT = 15000
const MAX_BYTES = 3 * 1024 * 1024
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const whole = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max
const time = (v: unknown): v is number => whole(v, 0, MAX_TIME)
const rating = (v: unknown): v is RecallRating => recallRatings.some(r => r === v)
const validId = (v: string) => /^[A-Z][A-Z0-9]{2,15}:note-[1-9]\d{0,8}:(?:[0-9]|[12][0-9])$/.test(v)
const interval = (r: RecallRating, step: number) =>
  r === 'again' ? 10 * 60000 : r === 'partial' ? DAY : INTERVALS[step - 1] * DAY

export type NotebookReview = {
  signature: string
  step: number
  rating: RecallRating
  lastReviewed: number
  due: number
  reviews: number
  recalled: number
}
type Shelf = { cards: Record<string, NotebookReview> }
export type NotebookRecallCard = RecallCard & {
  id: string
  signature: string
  noteId: string
  course: string
  section: string
  lesson: string
  topic: string
  due: number
  review: NotebookReview | null
}
// A non-security content/version fingerprint. The stable card ID alone is not
// enough if a different archive or a future editor replaces the source note.
function signature(note: CourseNote, card: RecallCard) {
  let hash = 14695981039346656037n
  for (const c of new TextEncoder().encode(JSON.stringify([note.createdAt, card.prompt, card.answer]))) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(c)) * 1099511628211n)
  }
  return hash.toString(16).padStart(16, '0')
}
function parse(raw: unknown): Shelf {
  if (raw === undefined) return { cards: {} }
  if (!object(raw) || Object.keys(raw).length !== 1 || !object(raw.cards)) throw Error('Invalid recall shelf.')
  const entries = Object.entries(raw.cards)
  if (entries.length > LIMIT || new TextEncoder().encode(JSON.stringify(raw)).length > MAX_BYTES)
    throw Error('Recall shelf limit exceeded.')
  const cards: Record<string, NotebookReview> = {}
  for (const [id, v] of entries) {
    if (
      !validId(id) ||
      !object(v) ||
      Object.keys(v).length !== 7 ||
      typeof v.signature !== 'string' ||
      !/^[0-9a-f]{16}$/.test(v.signature) ||
      !whole(v.step, 0, 5) ||
      !rating(v.rating) ||
      (v.rating === 'recalled' ? v.step < 1 : v.step !== 0) ||
      !time(v.lastReviewed) ||
      !time(v.due) ||
      v.due !== v.lastReviewed + interval(v.rating, v.step) ||
      !whole(v.reviews, 1) ||
      !whole(v.recalled, 0, v.reviews) ||
      (v.rating === 'recalled' && (v.recalled < v.step || v.recalled === 0)) ||
      (v.rating !== 'recalled' && v.recalled >= v.reviews)
    )
      throw Error('Invalid recall record.')
    cards[id] = {
      signature: v.signature,
      step: v.step,
      rating: v.rating,
      lastReviewed: v.lastReviewed,
      due: v.due,
      reviews: v.reviews,
      recalled: v.recalled,
    }
  }
  return { cards }
}

export function readNotebookRecall(state: WorkspaceState, now = Date.now()) {
  const notebook = readCourseNotebook(state)
  let cards: NotebookRecallCard[] = []
  try {
    if (notebook.issue) throw Error(notebook.issue)
    if (!time(now)) throw Error('Invalid time.')
    const shelf = parse(state.progress[notebookRecallKey])
    for (const n of notebook.notes.filter(n => !n.archived)) {
      for (const [i, card] of n.recall.entries()) {
        const id = `${n.course}:${n.id}:${i}`
        const sig = signature(n, card)
        const known = shelf.cards[id]
        // A changed source is never treated as remembered. Do not silently overwrite a conflicting record.
        if (known && known.signature !== sig) throw Error('Recall source changed.')
        const review = known ?? null
        cards.push({
          ...card,
          id,
          signature: sig,
          noteId: n.id,
          course: n.course,
          section: n.section,
          lesson: n.lesson,
          topic: n.topic,
          due: review?.due ?? Date.parse(n.createdAt),
          review,
        })
      }
    }
    cards = cards.sort((a, b) => a.due - b.due || a.id.localeCompare(b.id, undefined, { numeric: true }))
    return { cards, issue: '' }
  } catch {
    return {
      cards: [] as NotebookRecallCard[],
      issue: 'Notebook recall history could not be verified. Preserve your Scholar’s Archive; no records were changed.',
    }
  }
}
export function notebookRecallOverview(state: WorkspaceState, course: string, now = Date.now()) {
  const { cards, issue } = readNotebookRecall(state, now)
  const rows = cards.filter(c => c.course === course)
  const priority = (c: NotebookRecallCard) => (c.review ? (c.review.rating === 'recalled' ? 1 : 0) : 2)
  const due = rows
    .filter(c => c.due <= now)
    .sort(
      (a, b) => priority(a) - priority(b) || a.due - b.due || a.id.localeCompare(b.id, undefined, { numeric: true }),
    )
  const future = rows.find(c => c.due > now)
  return {
    issue,
    total: rows.length,
    due,
    practiced: rows.filter(c => c.review && c.review.lastReviewed <= now).length,
    nextDue: future?.due ?? null,
  }
}
export function reviewNotebookRecall(
  state: WorkspaceState,
  course: Course<string>,
  expected: Pick<NotebookRecallCard, 'id' | 'signature'> & { reviews: number },
  result: RecallRating,
  now = Date.now(),
): NotebookReview {
  if (!time(now) || now > MAX_TIME - 30 * DAY || !rating(result)) throw Error('Invalid recall review.')
  if (course.study.examInProgress(course.study.studyFrom(state.progress)))
    throw Error('Finish your timed exam before reviewing notebook cards.')
  const view = notebookRecallOverview(state, course.id, now)
  if (view.issue) throw Error(view.issue)
  const card = view.due.find(c => c.id === expected.id && c.signature === expected.signature)
  if (!card || (card.review?.reviews ?? 0) !== expected.reviews)
    throw Error('This recall card changed or is no longer due.')
  const previous = card.review
  const step = result === 'recalled' ? Math.min(5, (previous?.step ?? 0) + 1) : 0
  const next: NotebookReview = {
    signature: card.signature,
    step,
    rating: result,
    lastReviewed: now,
    due: now + interval(result, step),
    reviews: (previous?.reviews ?? 0) + 1,
    recalled: (previous?.recalled ?? 0) + Number(result === 'recalled'),
  }
  const shelf = parse(state.progress[notebookRecallKey])
  const updated = { cards: { ...shelf.cards, [card.id]: next } }
  parse(updated) // Validate the complete update before touching a workspace.
  state.progress[notebookRecallKey] = updated as unknown as Json
  return next
}
