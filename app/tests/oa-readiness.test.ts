import { describe, it, expect } from 'vitest'
import { examAnalysis } from '../src/core/oa-readiness'
import { adaptivePool } from '../src/core/adaptive-learning'
import type { Study, AssessmentResult } from '../src/core/d669-study'
const empty = (): Study => ({ section: 0, lesson: 0, topic: 0, attempts: [], session: null })
const form = (start: number, correct: number): AssessmentResult => {
  const qs = adaptivePool.slice(start, start + 50)
  return {
    ids: qs.map(q => q.id),
    choices: qs.map((q, i) => (i < correct ? q.answer : q.options.find(o => o !== q.answer)!)),
    score: 999,
    sectionScores: [],
  }
}
describe('OA readiness analysis', () => {
  it('does not fabricate a baseline', () => {
    const a = examAnalysis(empty())
    expect(a.latest).toBeUndefined()
    expect(a.delta).toBeNull()
    expect(a.freshTotal).toBe(0)
  })
  it('recalculates scores and compares only completed valid forms', () => {
    const s = empty()
    s.assessments = [form(0, 30), form(25, 40)]
    const a = examAnalysis(s)
    expect(a.latest?.score).toBe(40)
    expect(a.delta).toBe(20)
    expect(a.errors.length).toBe(10)
    expect(a.freshTotal).toBe(25)
    expect(a.freshCorrect).toBe(15)
  })
  it('rejects duplicate question IDs and invalid choices', () => {
    const s = empty(),
      a = form(0, 50),
      b = form(0, 50)
    a.ids[1] = a.ids[0]
    b.choices[0] = 'not a bank answer'
    s.assessments = [a, b]
    expect(examAnalysis(s).exams).toEqual([])
  })
  it('does not modify study state', () => {
    const s = empty()
    s.assessments = [form(0, 20)]
    const before = JSON.stringify(s)
    examAnalysis(s)
    expect(JSON.stringify(s)).toBe(before)
  })
})
