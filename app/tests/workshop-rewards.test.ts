import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { recordWorkshop } from '../src/core/games/workshop-rewards'
import { fragmentProgress } from '../src/core/egg-fragments'
it('shares fragments and prevents guided or repeated farming', () => {
  const s = newWorkspace('test', '2026-12-12T00:00:00Z').state,
    now = Date.parse('2026-12-12T12:00:00Z')
  recordWorkshop(s, 'a', true, false, now)
  expect(s.rewards.xp).toBe(0)
  for (let i = 0; i < 5; i++) recordWorkshop(s, 'q' + i, true, true, now)
  expect(s.rewards.xp).toBe(50)
  expect(s.rewards.fragments).toBe(1)
  expect(fragmentProgress(s)).toBe(0)
  recordWorkshop(s, 'q0', true, true, now)
  expect(fragmentProgress(s)).toBe(0)
  expect(s.rewards.xp).toBe(50)
  recordWorkshop(s, 'q0', false, true, now)
  recordWorkshop(s, 'q0', true, true, now)
  expect(fragmentProgress(s)).toBe(0)
  recordWorkshop(s, 'q0', false, true, now)
  recordWorkshop(s, 'q0', true, true, now + 86400000)
  expect(fragmentProgress(s)).toBe(1)
})
