import { expect, it } from 'vitest'
import { createCoursePack, appendCourseLesson } from '../src/core/course/course-creator'
import { previewCoursePack } from '../src/core/course/pack-import'
import { createPackRuntime } from '../src/core/course/pack-runtime'
import { newWorkspace } from '../src/core/workspace'
import { confirmPackImport, stagePackImport } from '../src/core/course/pack-catalog'

const notes = {
  title: 'Fictional field notes',
  notes: 'Observe the plant.\nRecord its stem height.',
  topicTitle: 'Observation',
}
it('creates a notes-only course and appends stable IDs to existing and new sections without mutating saved data', () => {
  const initial = createCoursePack({
    id: 'x123',
    title: 'Illustrative course',
    assessment: 'OA',
    sectionTitle: 'First',
    lesson: notes,
  })
  expect(previewCoursePack(initial).valid).toBe(true)
  expect(initial.questions).toEqual([])
  const workspace = newWorkspace('test', '2026-12-24T10:00:00.000Z')
  const runtime = createPackRuntime(initial).runtime!
  runtime.study.updateStudy(workspace.state, d => runtime.study.selectLesson(d, 0, 0, 0))
  const first = stagePackImport(workspace.state, initial).staged!
  expect(confirmPackImport(workspace.state, first, true).applied).toBe(true)
  const progress = structuredClone(workspace.state.progress)
  const appending = appendCourseLesson(initial, initial.sections[0].id, '', {
    title: 'Another lesson',
    notes: 'New notes',
  })
  const expanded = appendCourseLesson(appending, null, 'New section', notes)
  const staged = stagePackImport(workspace.state, expanded).staged!
  expect(confirmPackImport(workspace.state, staged, true).applied).toBe(true)
  expect(workspace.state.progress).toEqual(progress)
  expect(expanded.sections[0].lessons[0]).toEqual(initial.sections[0].lessons[0])
  expect(expanded.sections[0].lessons.map(l => l.id)).toEqual(['x123-l1', 'x123-l2'])
  expect(expanded.sections[1].lessons[0].id).toBe('x123-l3')
  expect(initial.sections).toHaveLength(1)
})

it('rejects creation over the built-in courses and does not manufacture practice from supplied notes', () => {
  const initial = createCoursePack({
    id: 'D670',
    title: 'Not allowed',
    assessment: 'PA',
    sectionTitle: 'First',
    lesson: notes,
  })
  expect(createPackRuntime(initial).runtime).toBeUndefined()
  expect(initial.questions).toHaveLength(0)
})
