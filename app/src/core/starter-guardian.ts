// A brand-new scholar's first Guardian: chosen once, when the workspace has no Guardian and no egg (so nothing
// imported or earned is ever replaced). The Guardian starts exactly like a freshly hatched one: level 1, no bond,
// no study XP. More Guardians still come only from eggs earned by studying.
import { normalizeGuardianIdentities } from './guardian-identity'
import { object, selectGuardian } from './sanctuary'
import type { WorkspaceState } from './workspace'

/** Species a new scholar can choose from, with the Guardian each one becomes. */
export const STARTERS = [
  ['luna', 'velora'],
  ['mallow', 'aurelia'],
  ['ember', 'cascade'],
  ['nova', 'solstice'],
  ['vesper', 'vesper'],
  ['briar', 'briar'],
  ['zephyr', 'zephyr'],
  ['prism', 'prism'],
  ['rook', 'rook'],
  ['solara', 'solara'],
] as const
const RECEIPT = 'guardian:starter'

/** True only for a workspace that has never had a Guardian or an egg, nor imported old-app progress. */
export function needsStarterGuardian(state: WorkspaceState) {
  if (state.rewards.receipts[RECEIPT]) return false
  if (Object.keys(state.guardians).length || Object.keys(state.eggs).length) return false
  if (Object.keys(object(state.sanctuary.completedHatches)).length) return false
  // anyone who brought over old-app progress keeps what came with it
  return state.extensions.legacyImportV1 === undefined
}

export function chooseStarterGuardian(state: WorkspaceState, type: string) {
  const starter = STARTERS.find(([t]) => t === type)
  if (!starter) throw Error('Choose one of the starting Guardians.')
  if (!needsStarterGuardian(state)) throw Error('Your first Guardian is already chosen.')
  const [, canon] = starter,
    id = 'starter:' + type
  state.guardians[id] = {
    id,
    type,
    name: canon[0].toUpperCase() + canon.slice(1),
    level: 1,
    bond: 0,
    studyXP: 0,
    totalStudyXP: 0,
    starter: true,
    familiar: { seenStage: 'New Bond' },
  }
  normalizeGuardianIdentities(state)
  state.rewards.receipts[RECEIPT] = true
  selectGuardian(state, id)
  return id
}
