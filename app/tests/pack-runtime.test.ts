import { expect, it } from 'vitest'
import { createPackRuntime } from '../src/core/course/pack-runtime'
import { newWorkspace } from '../src/core/workspace'
import type { CoursePackV1 } from '../src/core/course/pack-import'

function pack(code: string): CoursePackV1 {
  const p = code.toLowerCase()
  return {
    version: 1,
    id: code,
    title: 'Future study material',
    assessment: 'PA',
    sections: [{ id: p + '-s1', title: 'Section 1', lessons: [{ id: p + '-l1', title: 'Lesson' }] }],
    questions: [
      {
        id: p + '-q1',
        section: 'Section 1',
        lessonId: p + '-l1',
        prompt: 'An independently authored example',
        options: ['Correct', 'A longer incorrect option'],
        answer: 'Correct',
        why: 'An explanation.',
        conceptId: p + '-concept',
        review: 'approved-original',
      },
    ],
  }
}
it('constructs two future courses using the existing engines and isolates all study records and reward receipts', () => {
  const a = createPackRuntime(pack('FUTURE1')).runtime!
  const b = createPackRuntime(pack('FUTURE2')).runtime!
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  w.state.progress.d669StudyV1 = { old: 'leave alone' }
  w.state.progress.d670StudyV1 = { old: 'leave alone' }
  const q = a.content.questions[0]
  a.study.updateStudy(w.state, study => a.study.recordStudyAnswer(w.state, study, q, q.answer, 'independent'))
  expect(a.study.studyFrom(w.state.progress).attempts).toHaveLength(1)
  expect(b.study.studyFrom(w.state.progress).attempts).toHaveLength(0)
  expect(w.state.progress.d669StudyV1).toEqual({ old: 'leave alone' })
  expect(w.state.progress.d670StudyV1).toEqual({ old: 'leave alone' })
  expect(a.study.key).not.toBe(b.study.key)
  expect(w.state.rewards.receipts['imported:future1:first-correct:future1-q1']).toBe(true)
  expect(w.state.rewards.receipts['imported:future2:first-correct:future2-q1']).toBeUndefined()
  expect(a.tools.observatory.readiness(a.study.studyFrom(w.state.progress)).total).toBeGreaterThan(0)
  expect(a.features.examDay).toBe(false)
})
it('blocks built-in course replacement and malformed packs', () => {
  expect(createPackRuntime(pack('D669')).runtime).toBeUndefined()
  expect(createPackRuntime(pack('D670')).runtime).toBeUndefined()
  expect(createPackRuntime({}).runtime).toBeUndefined()
})
