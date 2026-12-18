import { expect, it } from 'vitest'
import { glossary, questions, assessmentEligible } from '../src/core/d669-content'
import { oracleDecisions, councilDecisions, vocabularyDecisions } from '../src/core/games/d669-decisions'
import { adaptiveDecisions, validDecision } from '../src/core/games/decision-engine'
import { pillars, rope } from '../src/core/games/d669-matching'
import { matchingRound } from '../src/core/games/matching-engine'
import { matchingCheckpoint, saveMatchingCheckpoint } from '../src/core/games/workshop-checkpoints'
import { newWorkspace } from '../src/core/workspace'
import { forgeActivities, patternActivities } from '../src/core/games/d669-manipulatives'
import { investigationItems, realmPool, conceptSortItems } from '../src/core/games/realm-content'
it('covers every glossary term with validated distinct choices', () => {
  expect(new Set(vocabularyDecisions.map(q => q.answer))).toEqual(new Set(glossary.map(([term]) => term)))
  expect(new Set(vocabularyDecisions.map(q => q.id)).size).toBe(vocabularyDecisions.length)
  expect(vocabularyDecisions.every(validDecision)).toBe(true)
})
it('distributes eligible shared questions across workshops and all five game sections', () => {
  const ids = new Set([...oracleDecisions, ...councilDecisions].map(q => q.id))
  expect(
    questions
      .filter(q => assessmentEligible(q) && (q.section === 'Section 2' || q.format === 'wgu-scenario'))
      .every(q => ids.has(q.id)),
  ).toBe(true)
  for (const bank of [oracleDecisions, councilDecisions]) {
    expect(new Set(bank.map(q => q.id)).size).toBe(bank.length)
    const first = adaptiveDecisions(bank, [], 10),
      next = adaptiveDecisions(
        bank,
        first.map(q => ({ id: q.id, correct: false })),
        10,
      )
    expect(next.every(q => !first.some(x => x.id === q.id))).toBe(true)
  }
  expect(new Set(conceptSortItems.map(q => q.section)).size).toBe(5)
  expect(conceptSortItems.length).toBe(83)
  expect(
    conceptSortItems.every(q => q.options.every(o => !/^Section [1-5]/.test(o)) && q.options.includes(q.answer)),
  ).toBe(true)
  expect(investigationItems.length).toBeGreaterThan(13)
  expect(investigationItems.every(q => q.evidence.length === 3)).toBe(true)
  expect(forgeActivities.length).toBeGreaterThan(5)
  expect(patternActivities.length).toBeGreaterThan(7)
})
it('keeps compact matching boards and restores their exact saved identities', () => {
  for (const p of [pillars, rope]) {
    const first = matchingRound(p, [])
    expect(first).toHaveLength(p.targets.length)
    const next = matchingRound(
      p,
      first.map(i => ({ id: p.id + ':' + i.id, correct: true })),
    )
    expect(next.every(i => !first.some(x => x.id === i.id))).toBe(true)
    const s = newWorkspace('test', '2026-12-12T00:00:00Z').state
    saveMatchingCheckpoint(
      s,
      p,
      { [next[0].id]: next[0].target },
      true,
      next.map(i => i.id),
    )
    const restored = matchingCheckpoint(s, p)
    expect(new Set(restored.items.map(i => i.id))).toEqual(new Set(next.map(i => i.id)))
    expect(restored.answers[next[0].id]).toBe(next[0].target)
  }
})
