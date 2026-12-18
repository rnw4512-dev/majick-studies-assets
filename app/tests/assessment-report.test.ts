import { describe, it, expect } from 'vitest'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { questions, assessmentEligible } from '../src/core/d669-content'
import {
  updateStudy,
  startStudy,
  submitAnswer,
  advanceStudyWithReport,
  studyFrom,
  startExam,
  finishExam,
} from '../src/core/d669-study'
import { summarizeSession } from '../src/core/assessment-report'
const pool = questions.filter(q => q.options.length === 4 && assessmentEligible(q))
const wrong = (q: (typeof pool)[number]) => q.options.find(o => o !== q.answer)!
function run(s: WorkspaceState, bank: typeof pool, mode: 'independent' | 'guided', correct: (i: number) => boolean) {
  updateStudy(s, d => startStudy(d, mode, bank))
  bank.forEach((q, i) => {
    submitAnswer(s, correct(i) ? q.answer : wrong(q))
    advanceStudyWithReport(s)
  })
  return studyFrom(s.progress).session!
}
const totals = (s: WorkspaceState) => ({
  xp: s.rewards.xp,
  crystals: s.rewards.crystals,
  fragments: s.rewards.fragments,
  chests: s.rewards.chests,
})
describe('assessment report', () => {
  it('reports exactly the rewards the session earned, and grants nothing extra', () => {
    const s = newWorkspace('t', '2026-12-09T00:00:00Z').state,
      before = totals(s)
    const session = run(s, pool.slice(0, 10), 'independent', i => i % 3 !== 0),
      after = totals(s)
    const r = session.report!
    expect(r.recordedAnswers).toBe(10)
    expect(r.finishedAt).toBeTruthy()
    expect({
      xp: r.rewards.xp,
      crystals: r.rewards.crystals,
      fragments: r.rewards.fragments,
      chests: r.rewards.chests,
    }).toEqual({
      xp: after.xp - before.xp,
      crystals: after.crystals - before.crystals,
      fragments: after.fragments - before.fragments,
      chests: after.chests - before.chests,
    })
    const sum = summarizeSession(session)!
    expect(sum).toMatchObject({ total: 10, correct: 6 })
    expect(sum.misses).toHaveLength(4)
  })
  it('schedules independent misses in Memory Vault box 1 for tomorrow; guided sessions schedule nothing', () => {
    const s = newWorkspace('t', '2026-12-09T00:00:00Z').state
    run(s, pool.slice(20, 24), 'independent', i => i !== 1)
    const cards = (
      s.progress.memoryVaultV1 as { cards: Record<string, { box: number; due: number; lastReviewed: number }> }
    ).cards
    expect(Object.keys(cards)).toEqual([pool[21].id])
    expect(cards[pool[21].id].box).toBe(1)
    expect(cards[pool[21].id].due - cards[pool[21].id].lastReviewed).toBe(86400000)
    const g = newWorkspace('t', '2026-12-09T00:00:00Z').state
    run(g, pool.slice(20, 24), 'guided', () => false)
    expect(g.progress.memoryVaultV1).toBeUndefined()
  })
  it('compares with the previous session of the same kind, size and coverage, and keeps history bounded', () => {
    const s = newWorkspace('t', '2026-12-09T00:00:00Z').state
    run(s, pool.slice(30, 35), 'independent', () => false)
    const second = run(s, pool.slice(30, 35), 'independent', () => true)
    expect(second.report!.previous).toMatchObject({ total: 5, correct: 0 })
    const study = studyFrom(s.progress)
    study.reportHistory = Array.from({ length: 120 }, () => ({
      kind: 'independent',
      total: 5,
      correct: 1,
      sections: [0],
      at: 'x',
    }))
    s.progress.d669StudyV1 = study as never
    run(s, pool.slice(30, 35), 'independent', () => true)
    expect(studyFrom(s.progress).reportHistory).toHaveLength(100)
  })
  it('builds a report for the 50-question exam simulator at submission', () => {
    const s = newWorkspace('t', '2026-12-09T00:00:00Z').state,
      bank = pool.slice(0, 50)
    updateStudy(s, d => startExam(d, bank, 0, Date.now()))
    const st = studyFrom(s.progress)
    st.session!.exam!.answers = bank.map((q, i) => (i < 45 ? q.answer : wrong(q)))
    s.progress.d669StudyV1 = st as never
    finishExam(s)
    const session = studyFrom(s.progress).session!
    expect(session.report).toMatchObject({ recordedAnswers: 50 })
    expect(summarizeSession(session)).toMatchObject({ total: 50, correct: 45 })
    expect(Object.keys((s.progress.memoryVaultV1 as { cards: object }).cards)).toHaveLength(5)
  })
})
