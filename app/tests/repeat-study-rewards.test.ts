import { it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { awardRepeatStudy, awardAssessmentBonus } from '../src/core/repeat-study-rewards'
import { fragmentProgress, awardStudyFragment } from '../src/core/egg-fragments'
const now = new Date(2026, 11, 12, 12).getTime()
const fresh = () => newWorkspace('scholar', new Date(now).toISOString()).state
it('limits repeat practice to 50 distinct questions each day, with crystals every ten', () => {
  const s = fresh()
  for (let i = 0; i < 80; i++) awardRepeatStudy(s, 'q' + i, now)
  expect(s.rewards.xp).toBe(100)
  expect(s.rewards.crystals).toBe(5)
  expect(awardRepeatStudy(s, 'q0', now)).toBe(0)
  expect(awardRepeatStudy(s, 'q0', now + 86400000)).toBe(2)
})
it('recognizes a 75/80 assessment once daily when no other XP was earned', () => {
  const s = fresh()
  for (let i = 0; i < 4; i++) awardStudyFragment(s, 'q' + i, now)
  expect(awardAssessmentBonus(s, 80, 75, 0, now)).toBe(true)
  expect(s.rewards.xp).toBe(20)
  expect(s.rewards.crystals).toBe(2)
  expect(s.rewards.fragments).toBe(1)
  expect(awardAssessmentBonus(s, 55, 55, 0, now)).toBe(false)
  expect(fragmentProgress(s)).toBe(0)
})
it('does not stack with existing XP, low scores or exceed the daily fragment cap', () => {
  const s = fresh()
  expect(awardAssessmentBonus(s, 55, 55, 10, now)).toBe(false)
  expect(awardAssessmentBonus(s, 55, 40, 0, now)).toBe(false)
  for (let i = 0; i < 25; i++) awardStudyFragment(s, 'q' + i, now)
  expect(awardAssessmentBonus(s, 55, 55, 0, now)).toBe(true)
  expect(s.rewards.fragments).toBe(5)
})
