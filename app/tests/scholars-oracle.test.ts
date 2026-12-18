import { describe, it, expect } from 'vitest'
import { questions, assessmentEligible } from '../src/core/d669-content'
import { scholarOracle, oracleMission } from '../src/core/scholars-oracle'
import type { Study } from '../src/core/d669-study'
const empty = (): Study => ({ section: 0, lesson: 0, topic: 0, attempts: [], session: null })
const q = questions.find(assessmentEligible)!
const wrong = q.options.find(o => o !== q.answer)!
describe('read-only Scholar Oracle', () => {
  it('empty evidence has no accuracy and unique eligible mission', () => {
    const s = empty(),
      a = scholarOracle(s)
    expect(a.accuracy).toBeNull()
    expect(a.cards).toHaveLength(5)
    expect(a.mission.questions).toHaveLength(10)
    expect(new Set(a.mission.questions.map(q => q.id)).size).toBe(10)
    expect(s).toEqual(empty())
  })
  it('ignores guided and invalid answers; repeated unresolved misses take priority', () => {
    const s = empty()
    s.attempts.push(
      { question: q.id, chosen: wrong, correct: false, mode: 'independent' },
      { question: q.id, chosen: wrong, correct: false, mode: 'test' },
      { question: q.id, chosen: q.answer, correct: true, mode: 'guided' },
      { question: q.id, chosen: 'invalid', correct: true, mode: 'test' },
    )
    const before = JSON.stringify(s),
      a = scholarOracle(s)
    expect(a.attempted).toBe(1)
    expect(a.recurring[0].id).toBe(q.id)
    expect(a.recurring[0].misses).toBe(2)
    expect(a.mission.questions[0].id).toBe(q.id)
    expect(JSON.stringify(s)).toBe(before)
  })
  it('a correct independent response clears the unresolved streak', () => {
    const s = empty()
    s.attempts.push(
      { question: q.id, chosen: wrong, correct: false, mode: 'test' },
      { question: q.id, chosen: wrong, correct: false, mode: 'test' },
      { question: q.id, chosen: q.answer, correct: true, mode: 'independent' },
    )
    expect(scholarOracle(s).recurring).toHaveLength(0)
    expect(oracleMission(s).repair).toBe(0)
  })
  it('does not present partial assessments as completed', () => {
    const s = empty()
    s.assessments = [{ ids: [q.id], choices: [q.answer], score: 1, sectionScores: [] }]
    expect(scholarOracle(s).history).toHaveLength(0)
  })
})
