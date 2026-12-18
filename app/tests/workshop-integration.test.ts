import { describe, expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { readRound, saveRound, tileCheckpoint, decisionCheckpoint } from '../src/core/games/workshop-checkpoints'
import type { Activity } from '../src/core/games/activity-engine'
import type { Decision } from '../src/core/games/decision-engine'
import { recordWorkshop } from '../src/core/games/workshop-rewards'
import { fragmentProgress, qualifyingAnswerCount, studyRewardDay } from '../src/core/egg-fragments'

const now = Date.parse('2026-12-12T12:00:00Z')
const fresh = () => newWorkspace('test', '2026-12-12T00:00:00Z').state
describe('Workshop persistence and shared rewards', () => {
  it('keeps distinct checkpoints and preserves them through JSON serialization', () => {
    const s = fresh()
    saveRound(s, 'tile:a', { cursor: 1, placed: ['a'], independent: true })
    saveRound(s, 'decision:b', { cursor: 2, score: 1 })
    const restored = JSON.parse(JSON.stringify(s)) as typeof s
    expect(readRound(restored, 'tile:a')).toEqual({ cursor: 1, placed: ['a'], independent: true })
    expect(readRound(restored, 'decision:b')).toEqual({ cursor: 2, score: 1 })
  })
  it('rejects malformed tile selections and invalid cursor values', () => {
    const s = fresh()
    const bank = [{ id: 'a', tiles: [{ id: 'one', label: 'One' }], solution: ['one'] }] as Activity[]
    saveRound(s, 'tile:a', {
      order: ['missing'],
      cursor: 999,
      placed: ['invalid', 'one', 'one'],
      checked: false,
      independent: true,
    })
    const restored = tileCheckpoint(s, 'tile:a', bank, bank)
    expect(restored.cursor).toBe(0)
    expect(restored.placed).toEqual(['one'])
    expect(restored.checked).toBe(false)
  })
  it('rejects invalid decision choices and out-of-range evidence', () => {
    const s = fresh()
    const bank = [{ id: 'a', options: ['yes', 'no'], evidence: ['clue'], answer: 'yes' }] as Decision[]
    saveRound(s, 'decision:a', {
      order: ['a'],
      cursor: 0,
      opened: [-1, 0, 0, 100],
      choice: 'invalid',
      checked: true,
      score: 999,
    })
    const restored = decisionCheckpoint(s, 'decision:a', bank, bank)
    expect(restored.opened).toEqual([0])
    expect(restored.choice).toBe('')
    expect(restored.checked).toBe(false)
    expect(restored.score).toBe(0)
  })
  it('continues chest qualification beyond the daily fragment cap and blocks duplicate qualification', () => {
    const s = fresh()
    for (let i = 0; i < 30; i++) recordWorkshop(s, 'challenge-' + i, true, true, now)
    expect(studyRewardDay(s, now).fragments).toBe(5)
    expect(s.rewards.fragments).toBe(5)
    expect(qualifyingAnswerCount(s)).toBe(30)
    expect(fragmentProgress(s)).toBe(0)
    recordWorkshop(s, 'challenge-0', true, true, now)
    expect(qualifyingAnswerCount(s)).toBe(30)
    expect(s.rewards.xp).toBe(300)
  })
})
