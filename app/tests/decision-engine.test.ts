import { expect, it } from 'vitest'
import { validDecision, gradeDecision, adaptiveDecisions, weightedDecisions } from '../src/core/games/decision-engine'
import { oracleDecisions, councilDecisions, trialDecisions } from '../src/core/games/d669-decisions'
it('provides validated source-linked decisions', () => {
  expect(oracleDecisions.length).toBeGreaterThan(0)
  expect(councilDecisions.length).toBeGreaterThan(0)
  for (const q of [...oracleDecisions, ...councilDecisions]) {
    expect(validDecision(q)).toBe(true)
    expect(gradeDecision(q, q.answer)).toBe(true)
  }
  expect(trialDecisions()).toHaveLength(55)
})
it('supports arbitrary courses and prioritizes unseen cases before review', () => {
  const a = {
    id: 'a',
    course: 'MATH',
    competency: 'one',
    prompt: '2+2?',
    options: ['3', '4'],
    answer: '4',
    why: 'Two pairs make four.',
  }
  const b = { ...a, id: 'b', competency: 'two' }
  expect(adaptiveDecisions([a, b], [{ id: 'b', correct: false }], 1)).toEqual([a])
  expect(
    adaptiveDecisions(
      [a, b],
      [
        { id: 'a', correct: true },
        { id: 'b', correct: false },
      ],
      1,
    ),
  ).toEqual([b])
  expect(weightedDecisions([a, b], ['one', 'two'], [1, 1], 2)).toEqual([a, b])
  expect(() => weightedDecisions([a], ['one', 'two'], [1, 1], 2)).toThrow()
})
