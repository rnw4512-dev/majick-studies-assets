import { describe, it, expect } from 'vitest'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { questions, assessmentEligible } from '../src/core/d669-content'
import { updateStudy, recordStudyAnswer } from '../src/core/d669-study'
import { eggHatchable, eggSettling, hatchGuardian, object } from '../src/core/sanctuary'
const DAY = 86400000,
  T0 = new Date(2026, 11, 8, 10).getTime()
const pool = questions.filter(q => q.options.length === 4 && assessmentEligible(q))
function withEgg(progress: number, extra: Record<string, unknown> = {}) {
  const s = newWorkspace('t', '2026-12-08T00:00:00Z').state
  s.eggs.e1 = { id: 'e1', type: 'luna', progress, goal: 28, ...extra } as never
  s.sanctuary.focusEggId = 'e1'
  return s
}
const right = (s: WorkspaceState, i: number, at: number) =>
  updateStudy(s, d => recordStudyAnswer(s, d, pool[i], pool[i].answer, 'independent', at))
describe('two-day hatching (owner rule 2026-12-08)', () => {
  it('an egg filled in one sitting waits, then settles on the next day of study and can hatch once', () => {
    const s = withEgg(0)
    for (let i = 0; i < 14; i++) right(s, i, T0 + i * 1000)
    expect(object(s.eggs.e1).progress).toBe(28)
    expect(eggSettling(s.eggs.e1)).toBe(true)
    expect(eggHatchable(s.eggs.e1)).toBe(false)
    expect(() => hatchGuardian(s, 'e1')).toThrow(/two study days/)
    right(s, 20, T0 + DAY)
    expect(eggHatchable(s.eggs.e1)).toBe(true)
    hatchGuardian(s, 'e1')
    expect(s.eggs.e1).toBeUndefined()
    expect(() => hatchGuardian(s, 'e1')).toThrow()
  })
  it('needs consecutive days: a gap restarts the pair', () => {
    const s = withEgg(27)
    right(s, 0, T0)
    expect(eggHatchable(s.eggs.e1)).toBe(false)
    right(s, 1, T0 + 2 * DAY)
    expect(eggHatchable(s.eggs.e1)).toBe(false)
    right(s, 2, T0 + 3 * DAY)
    expect(eggHatchable(s.eggs.e1)).toBe(true)
    expect((object(s.eggs.e1).moonDays as string[]).length).toBe(2)
  })
  it('keeps eggs that were already full before the rule hatchable', () => {
    const s = withEgg(28)
    expect(eggHatchable(s.eggs.e1)).toBe(true)
    expect(() => hatchGuardian(s, 'e1')).not.toThrow()
  })
})
