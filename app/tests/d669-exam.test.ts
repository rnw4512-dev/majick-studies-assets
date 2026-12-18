import { describe, expect, it } from 'vitest'
import { assessmentEligible, questions, sections } from '../src/core/d669-content'
import { finalMoonBank, fatigueSignal, improvedSections, sectionEvidence } from '../src/core/d669-exam'
import { recordStudyAnswer, studyFrom, type Study } from '../src/core/d669-study'
import { newWorkspace } from '../src/core/workspace'
const eligible = questions.filter(assessmentEligible)
const empty = (): Study => studyFrom({})
const attempt = (question: string, correct: boolean, at?: string): Study['attempts'][number] => ({
  question,
  chosen: 'fixture',
  correct,
  mode: 'independent',
  ...(at ? { at } : {}),
})
describe('Final Moon Review selection', () => {
  it('is deterministic, unique, eligible and balanced when there is no independent history', () => {
    const d = empty()
    d.attempts = questions.filter(q => !assessmentEligible(q)).map(q => ({ ...attempt(q.id, false), mode: 'guided' }))
    const bank = finalMoonBank(d, 37)
    expect(bank).toHaveLength(15)
    expect(new Set(bank.map(q => q.id)).size).toBe(15)
    expect(bank.every(assessmentEligible)).toBe(true)
    expect(bank.map(q => q.id)).toEqual(finalMoonBank(d, 37).map(q => q.id))
    expect(new Set(bank.map(q => q.section)).size).toBe(sections.length)
    for (const s of sections.keys()) expect(bank.filter(q => q.section === 'Section ' + (s + 1))).toHaveLength(3)
  })
  it('puts latest misses first, then unseen, then least recently correct', () => {
    const d = empty()
    const missed = eligible.slice(0, 3),
      unseen = eligible.slice(3, 5),
      correct = eligible.slice(5)
    d.attempts = [
      ...missed.map(q => attempt(q.id, true)),
      ...correct.map(q => attempt(q.id, true)),
      ...missed.map(q => attempt(q.id, false)),
      { ...attempt(unseen[0].id, true), mode: 'guided' },
    ]
    const bank = finalMoonBank(d, 8).map(q => q.id)
    expect(new Set(bank.slice(0, 3))).toEqual(new Set(missed.map(q => q.id)))
    expect(new Set(bank.slice(3, 5))).toEqual(new Set(unseen.map(q => q.id)))
    expect(bank.slice(5)).toEqual(correct.slice(0, 10).map(q => q.id))
  })
})
describe('Fatigue signals use dated evidence only', () => {
  const now = new Date(2026, 11, 6, 18)
  const today = (n: number, correct: (i: number) => boolean = () => true) =>
    Array.from({ length: n }, (_, i) => attempt(eligible[0].id, correct(i), new Date(2026, 11, 6, 9, i).toISOString()))
  it('ignores missing/invalid dates and guided attempts', () => {
    const d = empty()
    d.attempts = [attempt(eligible[0].id, false), attempt(eligible[0].id, false, 'invalid')]
    expect(fatigueSignal(d, now)).toBeNull()
    d.attempts.push(...today(10))
    expect(fatigueSignal(d, now)).toBe('short')
    d.attempts.push(...today(60).map(a => ({ ...a, mode: 'guided' as const })))
    expect(fatigueSignal(d, now)).toBe('short')
  })
  it('rests at 60 answers, not 59', () => {
    const d = empty()
    d.attempts = today(59)
    expect(fatigueSignal(d, now)).toBe('short')
    d.attempts = today(60)
    expect(fatigueSignal(d, now)).toBe('rest')
  })
  it('rests for a 90% to 65% decline, not a smaller drop', () => {
    const d = empty()
    d.attempts = today(40, i => (i < 20 ? i < 18 : i < 33))
    expect(fatigueSignal(d, now)).toBe('rest')
    d.attempts = today(40, i => (i < 20 ? i < 18 : i < 35))
    expect(fatigueSignal(d, now)).toBe('short')
  })
  it('does not count yesterday or future timestamps', () => {
    const d = empty()
    d.attempts = [
      ...today(10),
      ...Array.from({ length: 60 }, () => attempt(eligible[0].id, false, new Date(2026, 11, 5, 12).toISOString())),
      ...Array.from({ length: 60 }, () => attempt(eligible[0].id, false, new Date(2026, 11, 6, 23).toISOString())),
    ]
    expect(fatigueSignal(d, now)).toBe('short')
  })
})
it('only reports accuracy improvement in previously assessed sections', () => {
  const d = empty(),
    q = sections.map((_, i) => eligible.find(q => q.section === 'Section ' + (i + 1))!)
  d.attempts = [attempt(q[0].id, false), attempt(q[1].id, true), attempt(q[2].id, true), attempt(q[3].id, false)]
  const before = sectionEvidence(d)
  d.attempts.push(
    attempt(q[0].id, true),
    attempt(q[1].id, false),
    attempt(q[2].id, true),
    attempt(q[3].id, false),
    attempt(q[4].id, true),
  )
  expect(improvedSections(d, before).map(x => x.title)).toEqual([sections[0].title])
})
it('timestamps new answers without changing first-correct receipts or rewards', () => {
  const w = newWorkspace('exam-test', '2026-12-06T00:00:00Z'),
    d = empty(),
    q = eligible[0]
  d.attempts.push(attempt(q.id, false))
  const old = structuredClone(d.attempts[0])
  const before = Date.now()
  recordStudyAnswer(w.state, d, q, q.answer, 'independent')
  expect(Date.parse(d.attempts[1].at!)).toBeGreaterThanOrEqual(before)
  expect(d.attempts[0]).toEqual(old)
  expect(w.state.rewards.xp).toBe(10)
  expect(w.state.rewards.crystals).toBe(2) // 1 first-correct + 1 mistake repair
  // Plus the one-time egg-fragment evidence and study/repair loot receipts for this newly correct item.
  expect(w.state.rewards.receipts).toEqual({
    ['d669:first-correct:' + q.id]: true,
    ['vault:repair:' + q.id]: true,
    ['d669:fragment-evidence:' + q.id]: true,
    ['study:loot:' + q.id]: true,
    ['study:loot:repair:' + q.id]: true,
  })
  const rewards = structuredClone(w.state.rewards)
  recordStudyAnswer(w.state, d, q, q.answer, 'independent')
  recordStudyAnswer(w.state, d, q, q.answer, 'guided')
  expect(w.state.rewards).toEqual(rewards)
})
