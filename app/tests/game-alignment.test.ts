import { expect, it } from 'vitest'
import { patternActivities, forgeActivities } from '../src/core/games/d669-manipulatives'
import { pillars, rope } from '../src/core/games/d669-matching'
import { oracleDecisions, councilDecisions } from '../src/core/games/d669-decisions'
import { sections } from '../src/core/d669-content'
import { realmGames, realmPool } from '../src/core/games/realm-content'
it('links every construction activity to a supplied course topic', () => {
  const topics = new Set(sections.flatMap(s => s.lessons.flatMap(l => (l.sublessons ?? []).map(t => t.id))))
  for (const a of [...forgeActivities, ...patternActivities]) expect(topics.has(a.topic)).toBe(true)
  const explanations = patternActivities.map(a => a.why).join(' ')
  for (const pattern of ['closed', 'open', 'vowel-consonant-e', 'vowel teams', 'r-controlled', 'consonant-le'])
    expect(explanations).toContain(pattern)
})
it('covers five pillars and both Reading Rope branches', () => {
  expect(new Set(pillars.items.map(i => i.target)).size).toBe(5)
  expect(rope.targets.filter(t => t.group === 'Language comprehension')).toHaveLength(5)
  expect(rope.targets.filter(t => t.group === 'Word recognition')).toHaveLength(3)
})
it('keeps existing games supplied and evidence cases inspectable', () => {
  for (const g of realmGames) expect(realmPool(g.id).length).toBeGreaterThan(0)
  expect(oracleDecisions.length).toBeGreaterThan(0)
  expect(councilDecisions.every(q => q.evidence?.length === 3)).toBe(true)
})

it('Council requires intervention selection across all five competencies', () => {
  expect(new Set(councilDecisions.map(q => q.competency)).size).toBe(5)
  expect(councilDecisions.length).toBeGreaterThanOrEqual(8)
  const topics = new Set(sections.flatMap(s => s.lessons.flatMap(l => (l.sublessons ?? []).map(t => t.id))))
  for (const q of councilDecisions) {
    expect(q.id).toMatch(/^d669-council-/)
    expect(topics.has(q.topic!)).toBe(true)
    expect(q.distractorRationales).toHaveLength(q.options.length)
    expect(q.evidence).toHaveLength(3)
  }
})
