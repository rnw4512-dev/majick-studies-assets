import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import {
  appendCourseNotes,
  archiveCourseNote,
  notebookKey,
  notebookOverview,
  parseNoteBatch,
  readCourseNotebook,
  reviewCourseNote,
} from '../src/core/course/course-notebook'

const at = '2030-01-02T15:00:00.000Z'
const next = '2030-01-03T15:00:00.000Z'
const draft = {
  section: 'Section 1',
  lesson: 'Lesson 1',
  topic: 'Example topic',
  source: 'My notes',
  notes: 'An example note.',
  recall: [{ prompt: 'What is the example?', answer: 'An original answer.' }],
}
it('appends selected-course notes to compiled courses, keeps learning history and rewards separate, and survives the Archive', () => {
  const w = newWorkspace('test', at)
  w.state.rewards.xp = 87
  w.state.progress.d669StudyV1 = { attempts: [] }
  const before = structuredClone(w.state)
  expect(appendCourseNotes(w.state, 'D669', [draft], false, at).applied).toBe(false)
  expect(w.state).toEqual(before)
  expect(appendCourseNotes(w.state, 'D669', [draft], true, at).applied).toBe(true)
  expect(appendCourseNotes(w.state, 'D670', [draft], true, at).applied).toBe(true)
  expect(appendCourseNotes(w.state, 'D669', [draft], true, at).applied).toBe(false)
  const rows = readCourseNotebook(w.state).notes
  expect(rows.map(n => n.id)).toEqual(['note-1', 'note-2'])
  expect(notebookOverview(w.state, 'D669')).toMatchObject({ notes: 1, unseen: 1, cards: 1 })
  expect(reviewCourseNote(w.state, 'D670', 'note-1', next).applied).toBe(false)
  expect(reviewCourseNote(w.state, 'D669', 'note-1', next).applied).toBe(true)
  expect(notebookOverview(w.state, 'D669')).toMatchObject({ notes: 1, unseen: 0, cards: 1 })
  expect(archiveCourseNote(w.state, 'D669', 'note-1', true).applied).toBe(true)
  expect(notebookOverview(w.state, 'D669').notes).toBe(0)
  expect(archiveCourseNote(w.state, 'D669', 'note-1', false).applied).toBe(true)
  expect(readCourseNotebook(w.state).notes[0].reviewedAt).toBe(next)
  expect({ ...w.state, materials: before.materials }).toEqual(before)
  expect(parseBackup(exportBackup(w), 'test').state).toEqual(w.state)
})
it('parses multiple lessons without fabricating prompts and refuses bad batch input, duplicate cards and malformed saves atomically', () => {
  const w = newWorkspace('test', at)
  const batch = parseNoteBatch(
    JSON.stringify([draft, { section: 'Section 2', lesson: 'Lesson 3', notes: 'New notes.' }]),
  )
  expect(batch.issue).toBe('')
  expect(batch.drafts[1].recall).toEqual([])
  const invalid = [draft, { ...draft, lesson: '' }]
  expect(parseNoteBatch(JSON.stringify(invalid)).issue).toContain('Note 2')
  expect(
    parseNoteBatch(
      JSON.stringify([
        { ...draft, recall: [draft.recall[0], { ...draft.recall[0], prompt: ' WHAT IS THE EXAMPLE? ' }] },
      ]),
    ).issue,
  ).toBeTruthy()
  expect(parseNoteBatch('[{"section":"A","lesson":"B","notes":"Hi","unknown":true}]').issue).toBeTruthy()
  const before = structuredClone(w.state)
  expect(appendCourseNotes(w.state, 'NOCOURSE', [draft], true, at).applied).toBe(false)
  expect(appendCourseNotes(w.state, 'D669', invalid, true, at).applied).toBe(false)
  expect(w.state).toEqual(before)
  expect(appendCourseNotes(w.state, 'D669', batch.drafts, true, at).applied).toBe(true)
  expect(readCourseNotebook(w.state).notes).toHaveLength(2)
  w.state.materials[notebookKey] = { notes: ['broken'] }
  const damaged = structuredClone(w.state)
  expect(readCourseNotebook(w.state).issue).toBeTruthy()
  expect(appendCourseNotes(w.state, 'D669', [draft], true, at).applied).toBe(false)
  expect(archiveCourseNote(w.state, 'D669', 'note-1', true).applied).toBe(false)
  expect(w.state).toEqual(damaged)
})
