import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { readiness, targetedBank, assessmentHistory } from '../src/core/d669-observatory'
import { studyFrom, updateStudy, startStudy, submitAnswer, advanceStudy } from '../src/core/d669-study'
import { sectionPractice, wholeCourseTest } from '../src/core/d669-content'
const make = () => newWorkspace('test', '2026-12-03T00:00:00Z').state
it('separates independent evidence, untested coverage and guided practice; prioritizes misses', () => {
  const s = make(),
    q = sectionPractice(1, 'independent')[0]
  expect(readiness(studyFrom(s.progress)).accuracy).toBeNull()
  updateStudy(s, d => startStudy(d, 'guided', [q]))
  submitAnswer(s, q.answer)
  updateStudy(s, advanceStudy)
  expect(readiness(studyFrom(s.progress)).attempted).toBe(0)
  updateStudy(s, d => startStudy(d, 'independent', [q]))
  submitAnswer(
    s,
    q.options.find(o => o !== q.answer)!,
  )
  updateStudy(s, advanceStudy)
  const report = readiness(studyFrom(s.progress))
  expect(report).toMatchObject({ attempted: 1, correct: 0, missed: 1, accuracy: 0 })
  expect(report.priority.index).toBe(1)
  expect(targetedBank(studyFrom(s.progress), 1)[0].id).toBe(q.id)
})
it('records complete assessments once and retains both results after new tests', () => {
  const s = make()
  for (let i = 0; i < 2; i++) {
    const bank = wholeCourseTest(studyFrom(s.progress).attempts)
    updateStudy(s, d => startStudy(d, 'test', bank))
    for (const q of bank) {
      submitAnswer(s, q.answer)
      updateStudy(s, advanceStudy)
    }
    updateStudy(s, advanceStudy)
  }
  const h = assessmentHistory(studyFrom(s.progress))
  expect(h).toHaveLength(2)
  expect(h[0].score).toBe(55)
  expect(h[0].sectionScores).toEqual([11, 18, 8, 8, 10].map(total => ({ correct: total, total })))
  expect(new Set([...h[0].ids, ...h[1].ids]).size).toBe(110)
})
