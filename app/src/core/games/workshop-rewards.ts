import type { WorkspaceState } from '../workspace'
import {
  awardStudyFragment,
  everQualified,
  studyRewardDay,
  qualifyingAnswerCount,
  DAILY_FRAGMENT_CAP,
  CHEST_STEP,
} from '../egg-fragments'
import { earnedStudyChest } from '../treasury'
import { growFromStudy, settleFocusedEgg } from '../sanctuary'
import { object } from '../sanctuary'
export type WorkshopReward = { xp: number; crystals: number; fragment: number; chest: boolean; message: string }
// Separate game evidence, shared economy. Guided history is never promoted retroactively.
export function recordWorkshop(
  s: WorkspaceState,
  id: string,
  correct: boolean,
  independent: boolean,
  now = Date.now(),
): WorkshopReward {
  if (!id || !Number.isFinite(now)) throw Error('Invalid workshop outcome')
  const key = 'workshop:' + id,
    prior = object(s.progress.workshopIndependentV1),
    old = object(prior[key])
  const history = s.progress.manipulativePracticeV1
  s.progress.manipulativePracticeV1 = [
    ...(Array.isArray(history) ? history : []),
    { id, correct, independent, at: new Date(now).toISOString() },
  ].slice(-2000)
  const result: WorkshopReward = {
    xp: 0,
    crystals: 0,
    fragment: 0,
    chest: false,
    message: 'Guided practice saved; choose independent challenge to earn rewards.',
  }
  if (!independent) return result
  s.progress.workshopIndependentV1 = { ...prior, [key]: { correct, at: new Date(now).toISOString() } }
  if (!correct) {
    result.message = 'Practice saved. Repair this challenge to earn qualifying progress.'
    return result
  }
  const receipt = 'game:workshop:first-correct:' + id
  if (!s.rewards.receipts[receipt]) {
    s.rewards.receipts[receipt] = true
    s.rewards.xp += 10
    s.rewards.crystals += 1
    result.xp = 10
    result.crystals = 1
    growFromStudy(s, false, now)
  }
  const daily = studyRewardDay(s, now)
  if (daily.ids.includes(key)) {
    result.message = 'Already qualified today. Your learning progress is saved.'
    return result
  }
  if (everQualified(s, key) && old.correct !== false) {
    result.message = 'Already mastered. Try an unseen challenge or repair a mistake.'
    return result
  }
  result.fragment = awardStudyFragment(s, key, now)
  const count = qualifyingAnswerCount(s)
  if (count % CHEST_STEP === 0) result.chest = earnedStudyChest(s, 'd669:ten:' + count)
  settleFocusedEgg(s, now)
  result.message =
    daily.fragments >= DAILY_FRAGMENT_CAP
      ? 'Daily fragment cap reached; chest progress still counts.'
      : result.fragment
        ? 'Egg fragment earned!'
        : 'Qualifying answer saved toward your next egg fragment.'
  return result
}
