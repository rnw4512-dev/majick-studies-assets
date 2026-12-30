// Magic Vault A: the crystal market, treasure chests, wardrobe and Sanctuary décor.
// Crystals are only spent here. Earning extra crystals happens in three receipt-guarded places:
// Seals (games/rewards.ts), the daily study bonus and mistake repair (crystalBonuses, called from recordStudyAnswer).
import catalog from './treasures.json' with { type: 'json' }
import {
  INGREDIENTS,
  POTIONS,
  have,
  ingredientById,
  potionById,
  potionCount,
  vault,
  localDay,
  spendLuck,
  luckLeft,
  type Rarity,
} from './alchemy'
import { guardianView, object } from './sanctuary'
import type { JsonObject, WorkspaceState } from './workspace'
import { grantCareItem } from './guardian-care'

export type TreasureKind = 'accessory' | 'furniture' | 'decor' | 'toy'
export type Treasure = {
  id: string
  name: string
  kind: TreasureKind
  rarity: Rarity
  collection: 'scholar' | 'aurelia' | 'solstice'
  art: string
}
export const TREASURES = catalog as Treasure[]
export const treasureById = new Map(TREASURES.map(t => [t.id, t]))

export const ITEM_PRICE: Record<Rarity, number> = { common: 3, enchanted: 6, rare: 10, arcane: 18, celestial: 30 }
export const INGREDIENT_PRICE: Record<Rarity, number> = { common: 2, enchanted: 4, rare: 6, arcane: 9, celestial: 14 }
export const CHEST_PRICE = 12
export const EARN = { seal: 5, daily: 2, repair: 1, dailyAnswers: 5 } as const
export const MAX_ACCESSORIES = 3
export const MAX_DECOR = 8
// Buying a ready-made potion costs its ingredients plus a small brewer's fee, so brewing it yourself is always cheaper.
export const potionPrice = (id: string) => {
  const p = potionById.get(id)
  return p
    ? Object.entries(p.cost).reduce((sum, [ing, n]) => sum + INGREDIENT_PRICE[ingredientById.get(ing)!.rarity] * n, 0) +
        3
    : 0
}
export const itemPrice = (id: string) => {
  const t = treasureById.get(id)
  return t ? ITEM_PRICE[t.rarity] : 0
}

export type ColorChoice =
  | { mode: 'original' }
  | { mode: 'guardian'; guardianId: string; color: string; hue: number }
  | { mode: 'palette'; color: string }
export const PALETTES = {
  amethyst: '#b79ad9',
  forest: '#679c76',
  ruby: '#c45b75',
  sapphire: '#6199d4',
  teal: '#56b4b0',
  amber: '#dba76a',
  rose: '#e7a9c9',
  moonlight: '#bbc5e2',
} as const
export const ORIGINAL: ColorChoice = { mode: 'original' }
export type Treasury = {
  schemaVersion: 1
  owned: Record<string, true>
  wardrobe: Record<string, string[]>
  decor: string[]
  colors: Record<string, ColorChoice>
  chestsOpened: number
}
const HEX = /^#[0-9a-f]{6}$/i
function cleanColor(x: unknown): ColorChoice {
  const c = object(x as never)
  if (c.mode === 'palette' && HEX.test(String(c.color)))
    return { mode: 'palette', color: String(c.color).toLowerCase() }
  if (c.mode === 'guardian' && HEX.test(String(c.color)) && typeof c.guardianId === 'string')
    return {
      mode: 'guardian',
      guardianId: c.guardianId,
      color: String(c.color).toLowerCase(),
      hue: Number.isFinite(c.hue) ? Number(c.hue) : 0,
    }
  return ORIGINAL
}
export function readTreasury(state: WorkspaceState): Pick<Treasury, 'owned' | 'wardrobe' | 'decor' | 'colors'> {
  const raw = object(state.inventory.treasuryV1)
  const wardrobe = object(raw.wardrobe)
  return {
    owned: object(raw.owned) as unknown as Record<string, true>,
    wardrobe: Object.fromEntries(
      Object.entries(wardrobe).map(([g, ids]) => [
        g,
        Array.isArray(ids) ? (ids.filter(id => typeof id === 'string') as string[]) : [],
      ]),
    ),
    decor: Array.isArray(raw.decor) ? ((raw.decor as unknown[]).filter(id => typeof id === 'string') as string[]) : [],
    colors: Object.fromEntries(
      Object.entries(object(raw.colors))
        .map(([id, c]) => [id, cleanColor(c)])
        .filter(([, c]) => (c as ColorChoice).mode !== 'original'),
    ),
  }
}
function treasury(state: WorkspaceState): Treasury {
  const r = readTreasury(state)
  const t: Treasury = {
    schemaVersion: 1,
    owned: r.owned,
    wardrobe: r.wardrobe,
    decor: r.decor,
    colors: r.colors,
    chestsOpened: Math.max(0, Number(object(state.inventory.treasuryV1).chestsOpened) || 0),
  }
  state.inventory.treasuryV1 = t as unknown as JsonObject
  return t
}
const owns = (state: WorkspaceState, id: string) => readTreasury(state).owned[id] === true
export const ownsTreasure = owns

function receiptOnce(state: WorkspaceState, opId: string) {
  const receipt = 'vault:op:' + opId
  if (state.rewards.receipts[receipt]) return false
  state.rewards.receipts[receipt] = true
  return true
}
function spend(state: WorkspaceState, price: number) {
  if (!Number.isInteger(price) || price < 1) throw Error('Not for sale.')
  if (state.rewards.crystals < price) throw Error('Not enough crystals.')
  state.rewards.crystals -= price
}

export type Purchase = { kind: 'item' | 'potion' | 'ingredient' | 'chest'; id: string }
// Every purchase is one atomic change: crystals are spent and the goods added, or an error leaves the save untouched.
export function buy(state: WorkspaceState, purchase: Purchase, opId: string) {
  if (state.rewards.receipts['vault:op:' + opId]) return false
  switch (purchase.kind) {
    case 'item': {
      if (!treasureById.has(purchase.id)) throw Error('Unknown item.')
      if (owns(state, purchase.id)) throw Error('You already own this.')
      spend(state, itemPrice(purchase.id))
      treasury(state).owned[purchase.id] = true
      break
    }
    case 'potion': {
      const p = potionById.get(purchase.id)
      if (!p || !p.active) throw Error('This potion is not sold yet.')
      spend(state, potionPrice(p.id))
      const v = vault(state)
      v.potions[p.id] = potionCount(v, p.id) + 1
      break
    }
    case 'ingredient': {
      const i = ingredientById.get(purchase.id)
      if (!i) throw Error('Unknown ingredient.')
      spend(state, INGREDIENT_PRICE[i.rarity])
      const v = vault(state)
      v.ingredients[i.id] = have(v, i.id) + 1
      break
    }
    case 'chest':
      spend(state, CHEST_PRICE)
      state.rewards.chests += 1
      break
    default:
      throw Error('Unknown purchase.')
  }
  receiptOnce(state, opId)
  return true
}

// Treasure chest: one unowned treasure plus three ingredients. rng is injectable for tests.
// Rarity odds use the original Aetheria table, normalised over the rarities you still have treasures left in.
// Wishclover Brew doubles the arcane and celestial weights for one chest.
export const CHEST_WEIGHT: Record<Rarity, number> = { common: 54, enchanted: 26, rare: 13, arcane: 6, celestial: 1 }
export function chestOdds(state: WorkspaceState) {
  const owned = readTreasury(state).owned,
    pool = TREASURES.filter(t => !owned[t.id]),
    lucky = luckLeft(state, 'wishclover') > 0
  const rows = (Object.keys(CHEST_WEIGHT) as Rarity[])
    .filter(r => pool.some(t => t.rarity === r))
    .map(r => ({ rarity: r, weight: CHEST_WEIGHT[r] * (lucky && (r === 'arcane' || r === 'celestial') ? 2 : 1) }))
  const total = rows.reduce((n, r) => n + r.weight, 0)
  return rows.map(r => ({ rarity: r.rarity, probability: r.weight / total }))
}
export type ChestLoot = { treasure?: string; ingredients: string[]; crystals: number; lucky?: boolean }
export function openChest(state: WorkspaceState, opId: string, rng: () => number = Math.random): ChestLoot | false {
  if (state.rewards.receipts['vault:op:' + opId]) return false
  if (state.rewards.chests < 1) throw Error('You have no treasure chests.')
  const t = treasury(state)
  const pool = TREASURES.filter(x => !t.owned[x.id])
  const loot: ChestLoot = { ingredients: [], crystals: 0 }
  if (pool.length) {
    const odds = chestOdds(state)
    if (spendLuck(state, 'wishclover')) loot.lucky = true
    let roll = rng()
    const rarity = (odds.find(row => (roll -= row.probability) < 0) ?? odds[odds.length - 1]).rarity
    const tier = pool.filter(x => x.rarity === rarity)
    const pick = tier[Math.min(tier.length - 1, Math.floor(rng() * tier.length))]
    t.owned[pick.id] = true
    loot.treasure = pick.id
  } else {
    loot.crystals = 8
    state.rewards.crystals += 8
  }
  const v = vault(state),
    common = INGREDIENTS.filter(i => i.rarity !== 'celestial')
  for (let n = 0; n < 3; n++) {
    const i = common[Math.min(common.length - 1, Math.floor(rng() * common.length))]
    v.ingredients[i.id] = have(v, i.id) + 1
    loot.ingredients.push(i.id)
  }
  state.rewards.chests -= 1
  t.chestsOpened += 1
  receiptOnce(state, opId)
  return loot
}

// Wardrobe: up to three accessories per Guardian. An accessory is worn by one Guardian at a time.
export function toggleAccessory(state: WorkspaceState, guardianId: string, id: string) {
  const item = treasureById.get(id)
  if (!item || item.kind !== 'accessory') throw Error('Not an accessory.')
  if (!owns(state, id)) throw Error('You do not own this yet.')
  if (!Object.hasOwn(state.guardians, guardianId)) throw Error('Unknown Guardian.')
  const t = treasury(state),
    worn = t.wardrobe[guardianId] ?? []
  if (worn.includes(id)) {
    t.wardrobe[guardianId] = worn.filter(x => x !== id)
    return 'removed' as const
  }
  if (worn.length >= MAX_ACCESSORIES) throw Error('A Guardian can wear up to ' + MAX_ACCESSORIES + ' accessories.')
  for (const g of Object.keys(t.wardrobe)) t.wardrobe[g] = t.wardrobe[g].filter(x => x !== id)
  t.wardrobe[guardianId] = [...(t.wardrobe[guardianId] ?? []), id]
  return 'worn' as const
}
export const wornBy = (state: WorkspaceState, guardianId: string) =>
  (readTreasury(state).wardrobe[guardianId] ?? []).filter(id => treasureById.get(id)?.kind === 'accessory')
/** Every Guardian's worn accessories, for drawing them on the Guardians in the Sanctuary room (read-only). */
export const wardrobeView = (state: WorkspaceState): Record<string, string[]> =>
  Object.fromEntries(Object.keys(state.guardians).map(id => [id, wornBy(state, id)]))

// Sanctuary décor: up to eight furniture, décor or toy pieces placed in the Sanctuary.
export function toggleDecor(state: WorkspaceState, id: string) {
  const item = treasureById.get(id)
  if (!item || item.kind === 'accessory') throw Error('Not a Sanctuary piece.')
  if (!owns(state, id)) throw Error('You do not own this yet.')
  const t = treasury(state)
  if (t.decor.includes(id)) {
    t.decor = t.decor.filter(x => x !== id)
    return 'removed' as const
  }
  if (t.decor.length >= MAX_DECOR) throw Error('The Sanctuary has room for ' + MAX_DECOR + ' pieces.')
  t.decor = [...t.decor, id]
  return 'placed' as const
}
export const placedDecor = (state: WorkspaceState) =>
  readTreasury(state).decor.filter(id => {
    const t = treasureById.get(id)
    return !!t && t.kind !== 'accessory'
  })

// Daily study bonus: every answered question (any mode) counts toward today's goal of five; the fifth pays once per local day.
export function countDailyAnswer(state: WorkspaceState, now = Date.now()) {
  const day = localDay(now),
    receipt = 'vault:daily:' + day
  if (state.rewards.receipts[receipt]) return 0
  const p = object(state.progress.vaultDailyV1)
  const count = Math.min(EARN.dailyAnswers, (p.day === day && typeof p.count === 'number' ? p.count : 0) + 1)
  state.progress.vaultDailyV1 = { day, count }
  if (count < EARN.dailyAnswers) return 0
  state.rewards.receipts[receipt] = true
  const amount = EARN.daily * (spendLuck(state, 'fortune') ? 2 : 1)
  state.rewards.crystals += amount
  // The daily study goal also brings a Starlight Treat for the Guardians (owner request, 2026-12-09).
  grantCareItem(state, 'starlight-treat', 1)
  return amount
}
export function dailyProgress(state: WorkspaceState, now = Date.now()) {
  const day = localDay(now),
    p = object(state.progress.vaultDailyV1)
  if (state.rewards.receipts['vault:daily:' + day]) return EARN.dailyAnswers
  return p.day === day && typeof p.count === 'number' ? Math.min(EARN.dailyAnswers, p.count) : 0
}
// Mistake repair: a correct non-guided answer to a question you missed before pays once per question.
export function repairCrystal(state: WorkspaceState, questionId: string) {
  const receipt = 'vault:repair:' + questionId
  if (state.rewards.receipts[receipt]) return 0
  state.rewards.receipts[receipt] = true
  const amount = EARN.repair + (spendLuck(state, 'mending') ? 1 : 0)
  state.rewards.crystals += amount
  return amount
}

// Colours: free and reversible. "Match Guardian" stores the Guardian's accent and hue at the time it is chosen.
export function setTreasureColor(state: WorkspaceState, id: string, choice: ColorChoice) {
  if (!owns(state, id)) throw Error('You do not own this yet.')
  const t = treasury(state)
  let saved: ColorChoice
  if (choice.mode === 'original') saved = ORIGINAL
  else if (choice.mode === 'guardian') {
    if (!Object.hasOwn(state.guardians, choice.guardianId)) throw Error('Unknown Guardian.')
    const g = guardianView(choice.guardianId, state.guardians[choice.guardianId])
    if (!HEX.test(g.accent)) throw Error('This Guardian has no colour to match.')
    saved = {
      mode: 'guardian',
      guardianId: choice.guardianId,
      color: g.accent.toLowerCase(),
      hue: Number.isFinite(g.hue) ? g.hue : 0,
    }
  } else if (choice.mode === 'palette' && HEX.test(choice.color))
    saved = { mode: 'palette', color: choice.color.toLowerCase() }
  else throw Error('Choose a colour.')
  if (saved.mode === 'original') delete t.colors[id]
  else t.colors[id] = saved
  return saved
}
export const treasureColor = (state: WorkspaceState, id: string): ColorChoice =>
  readTreasury(state).colors[id] ?? ORIGINAL
export { luckLeft }
export const sellablePotions = () => POTIONS.filter(p => p.active)

// Earned loot shares the existing inventory and never charges crystals.
export function studyLoot(state: WorkspaceState, key: string, hard: boolean, repair = false) {
  const receipt = 'study:loot:' + key
  if (state.rewards.receipts[receipt]) return ''
  state.rewards.receipts[receipt] = true
  const roll = (salt: string) => {
    let h = 2166136261
    for (const ch of key + '|' + salt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    return (h >>> 0) / 4294967296
  }
  if (!repair && roll('drop') > (hard ? 0.14 : 0.115)) return ''
  const weights = Object.entries(CHEST_WEIGHT) as [Rarity, number][]
  let r = roll('rarity') * 100
  const rarity = (weights.find(([, n]) => (r -= n) < 0) ?? weights[0])[0]
  const t = treasury(state),
    pool = TREASURES.filter(x => x.rarity === rarity && !t.owned[x.id])
  if (!repair && roll('kind') >= 0.55 && pool.length) {
    const item = pool[Math.floor(roll('treasure') * pool.length)]
    t.owned[item.id] = true
    return item.name
  }
  const ingredients = INGREDIENTS.filter(x => x.rarity === rarity && !x.token)
  if (!ingredients.length) return ''
  const item = ingredients[Math.floor(roll('ingredient') * ingredients.length)],
    v = vault(state),
    qty = rarity === 'common' ? 2 : 1
  v.ingredients[item.id] = have(v, item.id) + qty
  return '+' + qty + ' ' + item.name
}
export function earnedStudyChest(state: WorkspaceState, key: string) {
  const receipt = 'study:chest:' + key
  if (state.rewards.receipts[receipt]) return false
  state.rewards.receipts[receipt] = true
  state.rewards.chests++
  return true
}
