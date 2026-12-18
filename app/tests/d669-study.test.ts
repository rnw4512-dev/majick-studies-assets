import { expect, it } from 'vitest'
import { assessmentEligible, sectionPractice, wholeCourseTest } from '../src/core/d669-content'
import { advanceStudy, startStudy, studyFrom, studyScore, submitAnswer, updateStudy } from '../src/core/d669-study'
import { newWorkspace } from '../src/core/workspace'

it('uses 55 unique eligible items, weighted across D669 competencies', () => {
  const bank = wholeCourseTest()
  expect(new Set(bank.map(question => question.id)).size).toBe(55)
  expect(bank.every(assessmentEligible)).toBe(true)
  for (let index = 1; index <= 5; index++) {
    expect(bank.filter(question => question.section === 'Section ' + index)).toHaveLength([11, 18, 8, 8, 10][index - 1])
  }
})

it('keeps guided and independent attempts distinct and grants stable first-correct rewards', () => {
  const { state } = newWorkspace('test-scholar', '2026-11-28T12:00:00.000Z')
  const question = sectionPractice(0, 'independent')[0]
  for (const mode of ['guided', 'independent', 'independent'] as const) {
    updateStudy(state, study => startStudy(study, mode, [question]))
    submitAnswer(state, question.answer)
    submitAnswer(state, question.answer)
    updateStudy(state, advanceStudy)
  }
  const study = studyFrom(state.progress)
  expect(study.attempts.map(attempt => attempt.mode)).toEqual(['guided', 'independent', 'independent'])
  expect(state.rewards).toMatchObject({
    xp: 10,
    crystals: 1,
    receipts: { ['d669:first-correct:' + question.id]: true },
  })
  expect(studyScore(study.session!)).toBe(1)
})
