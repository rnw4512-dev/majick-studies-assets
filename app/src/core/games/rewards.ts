import { object } from '../sanctuary'
import type { WorkspaceState } from '../workspace'
// Central game reward policy. Academic XP/crystals and growth remain owned by recordStudyAnswer.
export const GAME_REWARDS = {
  sealXp: 25,
  sealCrystals: 5,
  sealThreshold: 80,
  mendingXp: 0,
  legacyPerfectChapterFragments: 1,
} as const
export const GAME_IDS = [
  'whispering-library-1',
  'whispering-library-2',
  'whispering-library-3',
  'whispering-library-4',
  'whispering-library-5',
  'whispering-library-6',
  'whispering-library-7',
  'whispering-library-8',
  'whispering-library-9',
  'guardian-gauntlet',
  'memory-constellation',
  'hex-breaker',
  'section-sort',
  'scholar-investigation',
  'oracle-lens',
  // D670's copies of the classic realm games earn their own Realm Seals.
  'd670-guardian-gauntlet',
  'd670-memory-constellation',
  'd670-hex-breaker',
  'd670-section-sort',
  'd670-scholar-investigation',
] as const
export type GameId = (typeof GAME_IDS)[number]
export function isRewardGame(id: string): id is GameId {
  return GAME_IDS.some(g => g === id)
}
export function gameCollection(state: WorkspaceState) {
  return object(state.inventory.gameCollectiblesV1)
}
function collectible(state: WorkspaceState, id: string, label: string, kind: string) {
  const all = gameCollection(state)
  if (!Object.hasOwn(all, id)) all[id] = { label, kind }
  state.inventory.gameCollectiblesV1 = all
}
export function grantSeal(state: WorkspaceState, id: string, correct: number, total: number) {
  return isRewardGame(id) && seal(state, id, id.replaceAll('-', ' '), correct, total)
}
// Called only by the validated imported-course session adapter; separate receipts.
export function grantPrivateRealmSeal(
  state: WorkspaceState,
  course: string,
  kind: string,
  correct: number,
  total: number,
) {
  if (
    !/^[A-Z][A-Z0-9]{2,15}$/.test(course) ||
    ['D668', 'D670'].includes(course) ||
    !['guardian-gauntlet', 'hex-breaker', 'memory-constellation', 'section-sort', 'scholar-investigation'].includes(
      kind,
    )
  )
    return false
  return seal(state, privateRealmRewardId(course, kind), course + ' · ' + kind.replaceAll('-', ' '), correct, total)
}
export const privateRealmRewardId = (course: string, kind: string) =>
  'imported:' + course.toLowerCase() + ':classic:' + kind
function seal(state: WorkspaceState, id: string, label: string, correct: number, total: number) {
  if (
    !Number.isInteger(correct) ||
    !Number.isInteger(total) ||
    total < 1 ||
    correct < 0 ||
    correct > total ||
    correct * 100 < total * GAME_REWARDS.sealThreshold
  )
    return false
  const receipt = 'game:seal:' + id
  if (state.rewards.receipts[receipt]) return false
  state.rewards.receipts[receipt] = true
  state.rewards.xp += GAME_REWARDS.sealXp
  state.rewards.crystals += GAME_REWARDS.sealCrystals
  collectible(state, receipt, label + ' Realm Seal', 'seal')
  collectible(state, 'game:flourish:' + id, label + ' aura', 'flourish')
  return true
}
export function grantMendingSpark(state: WorkspaceState, questionId: string) {
  const receipt = 'game:mending:' + questionId
  if (state.rewards.receipts[receipt]) return false
  state.rewards.receipts[receipt] = true
  collectible(state, receipt, 'Mending Spark · ' + questionId, 'spark')
  return true
}
export function unlockLore(state: WorkspaceState, id: string, label: string) {
  if (!/^whispering-library-[1-9]:page-[1-9]$/.test(id)) return
  collectible(state, 'game:lore:' + id, label, 'lore')
}
export function grantLegacyChapterFragment(state: WorkspaceState, chapter: number, perfect: boolean) {
  if (!perfect || !Number.isInteger(chapter) || chapter < 1 || chapter > 3) return false
  const key = 'chapter-' + chapter,
    receipt = 'aetheria:adventure:story:D669:' + key
  const legacy = object(object(state.extensions.legacyImportV1).auxiliary)
  const old = object(object(object(legacy['aetheria-adventure-journal-v1']).D669).chapters)
  if (state.rewards.receipts[receipt] || Object.hasOwn(old, key)) return false
  state.rewards.receipts[receipt] = true
  state.rewards.fragments += GAME_REWARDS.legacyPerfectChapterFragments
  return true
}
export function setFlourish(state: WorkspaceState, id: string | null) {
  if (id !== null && object(gameCollection(state)[id]).kind !== 'flourish') throw Error('Flourish not unlocked.')
  state.sanctuary.gameFlourish = id
}
