import { expect, it } from 'vitest'
import { d670Lenses, d670WritingRope } from '../src/core/games/d670-activities'
import { pillars, rope } from '../src/core/games/d669-matching'
import { gradeMatch, matchingDisplayOrder, matchingRound, validPack } from '../src/core/games/matching-engine'
import { matchingCheckpoint, saveMatchingCheckpoint } from '../src/core/games/workshop-checkpoints'
import { newWorkspace } from '../src/core/workspace'

it('mixes scenario cards independently of concept gates while preserving card identities', () => {
  for (const pack of [pillars, rope, d670Lenses, d670WritingRope]) {
    const history: { id: string; correct: boolean }[] = []
    for (let round = 0; round < 6; round++) {
      const items = matchingRound(pack, history)
      const original = items.map(i => i.id)
      const display = matchingDisplayOrder(pack, items)
      const gates = [...new Set(pack.targets.map(t => t.group ?? ''))].flatMap(group =>
        pack.targets.filter(t => (t.group ?? '') === group),
      )
      expect(display.map(i => i.target)).not.toEqual(gates.map(t => t.id))
      expect(new Set(display.map(i => i.id))).toEqual(new Set(original))
      expect(items.map(i => i.id)).toEqual(original)
      expect(matchingDisplayOrder(pack, [...items].reverse())).toEqual(display)
      history.push(...items.map(i => ({ id: pack.id + ':' + i.id, correct: true })))
    }
  }
})

it('does not change saved matching identities, answers, score or independent mode', () => {
  for (const pack of [pillars, rope, d670Lenses, d670WritingRope]) {
    const state = newWorkspace('test', '2026-12-20T00:00:00Z').state
    const items = matchingRound(pack, [])
    const answers = { [items[0].id]: items[1].target, [items[1].id]: items[1].target }
    saveMatchingCheckpoint(
      state,
      pack,
      answers,
      true,
      items.map(i => i.id),
    )
    const restored = matchingCheckpoint(JSON.parse(JSON.stringify(state)), pack)
    expect(restored.independent).toBe(true)
    expect(restored.answers).toEqual(answers)
    expect(matchingDisplayOrder(pack, restored.items)).toEqual(matchingDisplayOrder(pack, items))
    expect(gradeMatch(pack, items[0].id, restored.answers[items[0].id])).toBe(false)
    expect(gradeMatch(pack, items[1].id, restored.answers[items[1].id])).toBe(true)
  }
})

it('provides a concept distinction and classroom application for every existing D670 matching card', () => {
  expect(d670Lenses.items.map(i => i.id)).toEqual(['r1', 'r2', 'r3', 'e1', 'e2', 'e3', 'i1', 'i2', 'i3'])
  expect(d670WritingRope.items.map(i => i.id)).toEqual([
    'ct1',
    'ct2',
    'sy1',
    'sy2',
    'ts1',
    'ts2',
    'wc1',
    'wc2',
    'tr1',
    'tr2',
  ])
  for (const pack of [d670Lenses, d670WritingRope]) {
    expect(validPack(pack)).toBe(true)
    expect(pack.targets.every(t => t.description && t.description.length > 20)).toBe(true)
    for (const item of pack.items) {
      expect(item.application?.length).toBeGreaterThan(20)
      expect(gradeMatch(pack, item.id, item.target)).toBe(true)
    }
  }
})
