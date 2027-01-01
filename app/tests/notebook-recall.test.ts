import { expect, it } from 'vitest'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { courseById } from '../src/core/courses'
import { appendCourseNotes, archiveCourseNote, notebookKey } from '../src/core/course/course-notebook'
import {
  notebookRecallKey,
  notebookRecallOverview,
  reviewNotebookRecall,
  readNotebookRecall,
} from '../src/core/course/notebook-recall'
import { priorLearningContext, buildStudyRequest } from '../src/core/course/study-intake'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
const now = Date.parse('2030-01-20T12:00:00Z'),
  day = 86400000,
  at = new Date(now).toISOString()
const course = courseById('D669'),
  other = courseById('D670')
const draft = {
  section: 'Reading',
  lesson: 'Fluency',
  topic: 'Fluency automaticity',
  source: 'My lesson notes',
  notes: 'A personally reviewed explanation.',
  recall: [{ prompt: 'What might a fluent reader do?', answer: 'Read with accuracy and expression.' }],
}
function seed() {
  const w = newWorkspace('test', at)
  expect(appendCourseNotes(w.state, course.id, [draft], true, at).applied).toBe(true)
  return w
}
function expected(state: WorkspaceState, t: number, code = course.id) {
  const card = notebookRecallOverview(state, code, t).due[0]
  return { id: card.id, signature: card.signature, reviews: card.review?.reviews ?? 0 }
}
it('learns only from confirmed saved originals and changes only its own schedule', () => {
  const w = newWorkspace('test', at)
  expect(appendCourseNotes(w.state, course.id, [draft], false, at).applied).toBe(false)
  expect(notebookRecallOverview(w.state, course.id, now).total).toBe(0)
  expect(appendCourseNotes(w.state, course.id, [draft], true, at).applied).toBe(true)
  expect(appendCourseNotes(w.state, other.id, [draft], true, at).applied).toBe(true)
  w.state.rewards.xp = 186
  const before = structuredClone(w.state)
  const card = expected(w.state, now)
  expect(() => reviewNotebookRecall(w.state, other, card, 'recalled', now)).toThrow('changed')
  const review = reviewNotebookRecall(w.state, course, card, 'recalled', now)
  expect(review).toMatchObject({ step: 1, due: now + day, reviews: 1, recalled: 1 })
  expect(notebookRecallOverview(w.state, course.id, now)).toMatchObject({
    total: 1,
    practiced: 1,
    due: [],
    nextDue: now + day,
  })
  expect(notebookRecallOverview(w.state, other.id, now).due).toHaveLength(1)
  expect(() => reviewNotebookRecall(w.state, course, card, 'recalled', now)).toThrow('no longer due')
  expect({ ...w.state, progress: { ...w.state.progress, [notebookRecallKey]: undefined } }).toEqual({
    ...before,
    progress: { ...before.progress, [notebookRecallKey]: undefined },
  })
  expect(parseBackup(exportBackup(w), 'test').state).toEqual(w.state)
})
it('spaces consecutive successful recall, resets gaps, and prioritizes due repairs over new cards', () => {
  const w = seed(),
    s = w.state
  let t = now
  for (const [i, days] of [1, 3, 7, 14, 30, 30].entries()) {
    const review = reviewNotebookRecall(s, course, expected(s, t), 'recalled', t)
    expect(review).toMatchObject({ step: Math.min(5, i + 1), due: t + days * day })
    t = review.due
  }
  const miss = reviewNotebookRecall(s, course, expected(s, t), 'again', t)
  expect(miss).toMatchObject({ step: 0, due: t + 600000, reviews: 7, recalled: 6 })
  expect(
    appendCourseNotes(
      s,
      course.id,
      [{ ...draft, topic: 'Another topic', recall: [{ prompt: 'New prompt?', answer: 'New answer.' }] }],
      true,
      at,
    ).applied,
  ).toBe(true)
  expect(notebookRecallOverview(s, course.id, t).due[0].noteId).toBe('note-2')
  t = miss.due
  expect(notebookRecallOverview(s, course.id, t).due[0].noteId).toBe('note-1')
  const partial = reviewNotebookRecall(s, course, expected(s, t), 'partial', t)
  expect(partial).toMatchObject({ step: 0, due: t + day })
  t = partial.due
  expect(reviewNotebookRecall(s, course, expected(s, t), 'recalled', t).step).toBe(1)
})
it('keeps archive and restore schedules and refuses stale, corrupted or changed sources without data loss', () => {
  const { state: s } = seed()
  const card = expected(s, now)
  reviewNotebookRecall(s, course, card, 'again', now)
  expect(archiveCourseNote(s, course.id, 'note-1', true).applied).toBe(true)
  expect(notebookRecallOverview(s, course.id, now + day).total).toBe(0)
  expect(archiveCourseNote(s, course.id, 'note-1', false).applied).toBe(true)
  expect(notebookRecallOverview(s, course.id, now + day).due[0].review?.rating).toBe('again')
  expect(() => reviewNotebookRecall(s, course, card, 'recalled', now + day)).toThrow('changed')
  const snapshot = structuredClone(s)
  const raw = s.materials[notebookKey] as { notes: { recall: { answer: string }[] }[] }
  raw.notes[0].recall[0].answer = 'Changed answer.'
  expect(readNotebookRecall(s, now + day).issue).toBeTruthy()
  expect(() => reviewNotebookRecall(s, course, card, 'recalled', now + day)).toThrow('verified')
  expect(s.progress).toEqual(snapshot.progress)
  s.materials[notebookKey] = snapshot.materials[notebookKey]
  s.progress[notebookRecallKey] = { cards: { invalid: {} } }
  const damaged = structuredClone(s)
  expect(() => reviewNotebookRecall(s, course, card, 'recalled', now + day)).toThrow('verified')
  expect(s).toEqual(damaged)
})
it('passes only separately labeled self-rated counts to matched AI intake context', () => {
  const { state: s } = seed()
  reviewNotebookRecall(s, course, expected(s, now), 'again', now)
  const raw = 'Fluency automaticity supports explicit practice.'
  const before = structuredClone(s)
  const context = priorLearningContext(s, other.id, raw, now + 600000)
  expect(context.priorNotes[0]).toMatchObject({
    course: course.id,
    selfRecall: { practiced: 1, due: 1, gaps: 1, total: 1 },
  })
  const request = buildStudyRequest(other.id, other.title, raw, context)
  expect(request).toContain('Notebook self-recall counts are self-rated')
  expect(request).not.toContain(draft.recall[0].answer)
  expect(s).toEqual(before)
})
it('does not permit recall during a formal test session', () => {
  const w = newWorkspace('test', at)
  const compiled = courseById('D670')
  // A test-mode session is enough to activate the existing per-course lock.
  expect(appendCourseNotes(w.state, compiled.id, [draft], true, at).applied).toBe(true)
  compiled.study.updateStudy(w.state, state => {
    compiled.study.startStudy(state, 'test', compiled.content.questions.slice(0, 50))
  })
  const before = structuredClone(w.state)
  expect(() => reviewNotebookRecall(w.state, compiled, expected(w.state, now, compiled.id), 'recalled', now)).toThrow(
    'timed exam',
  )
  expect(w.state).toEqual(before)
})
