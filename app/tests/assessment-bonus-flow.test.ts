import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { wholeCourseTest, type D669Question } from '../src/core/d669-content'
import {
  advanceStudyWithReport,
  examChoose,
  examMove,
  finishExam,
  recordStudyAnswer,
  startExam,
  startStudy,
  submitAnswer,
  updateStudy,
} from '../src/core/d669-study'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'

const DAY = 86400000,
  NOON = new Date(2026, 11, 12, 12).getTime()
const wrong = (q: D669Question) => q.options.find(o => o !== q.answer)!
// Answer a whole assessment: the first `miss` questions wrong, the rest right.
function practiceTest(s: WorkspaceState, bank: D669Question[], miss = 0) {
  updateStudy(s, d => startStudy(d, 'test', bank))
  bank.forEach((q, i) => {
    submitAnswer(s, i < miss ? wrong(q) : q.answer)
    advanceStudyWithReport(s)
  })
}
function timedExam(s: WorkspaceState, bank: D669Question[], miss = 0) {
  updateStudy(s, d => {
    startExam(d, bank, 100)
    bank.forEach((q, i) => {
      examMove(d, i)
      examChoose(d, i < miss ? wrong(q) : q.answer)
    })
  })
  finishExam(s)
}
function masteredYesterday(bank: D669Question[]) {
  const s = newWorkspace('scholar', new Date(NOON - 2 * DAY).toISOString()).state
  updateStudy(s, d => bank.forEach(q => recordStudyAnswer(s, d, q, q.answer, 'independent', NOON - DAY)))
  return s
}
const snap = (s: WorkspaceState) => ({ xp: s.rewards.xp, crystals: s.rewards.crystals })
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOON)
})
afterEach(() => vi.useRealTimers())

for (const [name, run] of [
  ['practice test', practiceTest],
  ['timed exam', timedExam],
] as const) {
  it(name + ': a retake of mastered material at 80%+ earns review XP AND the daily bonus', () => {
    const bank = wholeCourseTest()
    expect(bank.length).toBe(55)
    const s = masteredYesterday(bank),
      b = snap(s)
    run(s, bank, 5) // 50/55 = 91%
    const repeatXP = 50 * 2 // 50 correct mastered answers, 2 XP each (cap 100)
    expect(s.rewards.xp - b.xp).toBe(repeatXP + 20)
    expect(s.rewards.crystals - b.crystals).toBeGreaterThanOrEqual(5 + 2) // 5 review crystals + 2 bonus (+ any daily-goal crystal)
    expect((s.progress.assessmentBonusV1 as { day: string }).day).toBeTruthy()
  })
  it(name + ': the bonus is once per day, and a below-80% retake earns none', () => {
    const bank = wholeCourseTest(),
      s = masteredYesterday(bank)
    run(s, bank, 20) // 35/55 = 64%: no bonus
    expect(s.progress.assessmentBonusV1).toBeUndefined()
    run(s, bank, 0) // 100% later the same day: bonus now
    const b = snap(s)
    run(s, bank, 0) // a third run: no second bonus, repeat cap already used
    expect(s.rewards.xp - b.xp).toBe(0)
    vi.setSystemTime(NOON + DAY)
    const c = snap(s)
    run(s, bank, 0) // next day: bonus again
    expect(s.rewards.xp - c.xp).toBe(100 + 20)
  })
  it(name + ': a first-ever assessment pays first-time XP and no fallback bonus', () => {
    const bank = wholeCourseTest(),
      s = newWorkspace('scholar', new Date(NOON - DAY).toISOString()).state,
      b = snap(s)
    run(s, bank, 0)
    expect(s.rewards.xp - b.xp).toBe(55 * 10)
    expect(s.progress.assessmentBonusV1).toBeUndefined()
  })
}
it('practice-test report shows the bonus in the session totals', () => {
  const bank = wholeCourseTest(),
    s = masteredYesterday(bank)
  practiceTest(s, bank, 0)
  let xp = -1
  updateStudy(s, d => {
    xp = d.session?.report?.rewards.xp ?? -1
  })
  expect(xp).toBe(100 + 20)
})
import { claimMakeGood, canClaimMakeGood } from '../src/core/repeat-study-rewards'
it('the apology gift adds 3 chests and 5 egg fragments exactly once', () => {
  const s = newWorkspace('scholar', new Date(NOON).toISOString()).state
  s.rewards.chests = 2
  s.rewards.fragments = 4
  expect(canClaimMakeGood(s)).toBe(true)
  expect(claimMakeGood(s)).toBe(true)
  expect(s.rewards.chests).toBe(5)
  expect(s.rewards.fragments).toBe(9)
  expect(claimMakeGood(s)).toBe(false)
  expect(s.rewards.chests).toBe(5)
  expect(s.rewards.fragments).toBe(9)
  expect(canClaimMakeGood(s)).toBe(false)
})
