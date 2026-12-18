import { describe, it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { wholeCourseTest } from '../src/core/d669-content'
import {
  startExam,
  examChoose,
  examMove,
  examFlag,
  finishExam,
  studyFrom,
  updateStudy,
  examInProgress,
  submitAnswer,
  advanceStudy,
  startStudy,
} from '../src/core/d669-study'
const bank = wholeCourseTest(),
  now = Date.parse('2026-12-07T00:00:00Z')
const setup = () => {
  const w = newWorkspace('test-scholar', new Date(now).toISOString())
  updateStudy(w.state, d => startExam(d, bank, 30, now))
  return w.state
}
describe('independent simulator', () => {
  it('keeps answer changes, flags and timer separate from scored evidence', () => {
    const state = setup(),
      before = JSON.stringify(state.rewards)
    updateStudy(state, d => {
      examChoose(
        d,
        bank[0].options.find(o => o !== bank[0].answer)!,
      )
      examChoose(d, bank[0].answer)
      examFlag(d)
      examMove(d, 5)
    })
    const d = studyFrom(state.progress)
    expect(d.session?.exam?.answers[0]).toBe(bank[0].answer)
    expect(d.session?.exam?.flags).toEqual([0])
    expect(d.session?.exam?.cursor).toBe(5)
    expect(d.session?.exam?.deadline).toBe(now + 1800000)
    expect(d.attempts).toEqual([])
    expect(JSON.stringify(state.rewards)).toBe(before)
    expect(examInProgress(d)).toBe(true)
    expect(() => finishExam(state)).toThrow()
    expect(d.attempts).toEqual([])
  })
  it('grades only final selections once through existing evidence', () => {
    const state = setup()
    updateStudy(state, d => {
      bank.forEach((q, i) => {
        examMove(d, i)
        examChoose(d, q.answer)
      })
    })
    finishExam(state)
    const d = studyFrom(state.progress)
    expect(d.attempts).toHaveLength(55)
    expect(d.assessments?.[0].score).toBe(55)
    expect(examInProgress(d)).toBe(false)
    const before = JSON.stringify(state)
    expect(() => finishExam(state)).toThrow()
    expect(JSON.stringify(state)).toBe(before)
  })
  it('blocks legacy answer and advance calls on simulator drafts', () => {
    const state = setup()
    submitAnswer(state, bank[0].answer)
    updateStudy(state, advanceStudy)
    expect(studyFrom(state.progress).attempts).toEqual([])
    expect(studyFrom(state.progress).session?.index).toBe(0)
  })
  it('keeps legacy test sessions resumable', () => {
    const state = setup()
    updateStudy(state, d => startStudy(d, 'test', bank))
    submitAnswer(state, bank[0].answer)
    updateStudy(state, advanceStudy)
    expect(studyFrom(state.progress).session?.index).toBe(1)
  })
})
