import { describe, it, expect } from 'vitest'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { questions, assessmentEligible } from '../src/core/d669-content'
import { updateStudy, recordStudyAnswer } from '../src/core/d669-study'
import { qualifyingAnswerCount, fragmentProgress } from '../src/core/egg-fragments'
const DAY = 86400000,
  T0 = new Date(2026, 11, 8, 15).getTime()
const pool = questions.filter(q => q.options.length === 4 && assessmentEligible(q))
const wrong = (q: (typeof pool)[number]) => q.options.find(o => o !== q.answer)!
const fresh = () => newWorkspace('t', '2026-12-08T00:00:00Z').state
function answer(s: WorkspaceState, i: number, ok: boolean, at: number, mode: 'independent' | 'guided' = 'independent') {
  const q = pool[i]
  updateStudy(s, d => recordStudyAnswer(s, d, q, ok ? q.answer : wrong(q), mode, at))
  return s.progress.lastStudyRewardV1 as Record<string, unknown>
}
describe('daily study rewards (owner rule 2026-12-08)', () => {
  it('a new question qualifies once; re-answering a known question does not re-earn on later days', () => {
    const s = fresh()
    expect(answer(s, 0, true, T0)).toMatchObject({ qualified: true, route: 'new' })
    expect(answer(s, 0, true, T0 + 1000)).toMatchObject({ qualified: false, reason: 'already-today' })
    expect(answer(s, 0, true, T0 + DAY)).toMatchObject({ qualified: false, reason: 'mastered' })
    expect(qualifyingAnswerCount(s)).toBe(1)
  })
  it('repairing the latest miss qualifies, once per day', () => {
    const s = fresh()
    answer(s, 1, true, T0)
    expect(answer(s, 1, false, T0 + DAY)).toMatchObject({ reason: 'incorrect' })
    expect(answer(s, 1, true, T0 + DAY + 1000)).toMatchObject({ qualified: true, route: 'repair' })
    expect(answer(s, 1, true, T0 + 2 * DAY)).toMatchObject({ qualified: false, reason: 'mastered' })
    expect(qualifyingAnswerCount(s)).toBe(2)
  })
  it('a Memory Vault card due today qualifies; one not yet due does not', () => {
    const s = fresh()
    answer(s, 2, true, T0)
    s.progress.memoryVaultV1 = { cards: { [pool[2].id]: { box: 2, due: T0 + 3 * DAY, lastReviewed: T0 } } } as never
    expect(answer(s, 2, true, T0 + DAY)).toMatchObject({ qualified: false, reason: 'mastered' })
    expect(answer(s, 2, true, T0 + 3 * DAY)).toMatchObject({ qualified: true, route: 'review' })
  })
  it('guided answers never qualify', () => {
    expect(answer(fresh(), 3, true, T0, 'guided')).toMatchObject({ qualified: false, reason: 'guided' })
  })
  it('caps egg fragments at five per day; chests keep counting; the cap resets the next day', () => {
    const s = fresh()
    for (let i = 0; i < 30; i++) answer(s, 10 + i, true, T0 + i)
    expect(s.rewards.fragments).toBe(5)
    expect(s.rewards.chests).toBe(3)
    expect(qualifyingAnswerCount(s)).toBe(30)
    expect(s.progress.lastStudyRewardV1).toMatchObject({ reason: 'capped' })
    answer(s, 50, true, T0 + DAY)
    expect(fragmentProgress(s)).toBe(1)
  })
  it('seeds the chest counter from existing progress and keeps the save bounded over many days', () => {
    const s = fresh()
    for (let i = 0; i < 7; i++) s.rewards.receipts['d669:fragment-evidence:legacy-' + i] = true
    answer(s, 60, true, T0)
    expect(qualifyingAnswerCount(s)).toBe(8)
    const before = Object.keys(s.rewards.receipts).length
    for (let d = 1; d <= 40; d++) {
      answer(s, 60, false, T0 + d * DAY)
      answer(s, 60, true, T0 + d * DAY + 1000)
    }
    expect(qualifyingAnswerCount(s)).toBe(48)
    // Only one-time records may be added: four chests (10/20/30/40), one repair loot/crystal, and the existing
    // once-per-day Vault crystal bonus. Never a record per question per day.
    const added = Object.keys(s.rewards.receipts).slice(before)
    expect(added.filter(k => k.startsWith('study:chest:'))).toHaveLength(4)
    expect(added.filter(k => !k.startsWith('study:chest:') && !k.startsWith('vault:daily:'))).toHaveLength(2)
    expect(added.some(k => k.includes(pool[60].id) && /\d{4}-\d{2}-\d{2}/.test(k))).toBe(false)
    expect((s.progress.studyRewardDayV1 as { ids: string[] }).ids).toHaveLength(1)
  })
})
