// Magic Vault A: the crystal market, treasure chests, wardrobe and Sanctuary décor.
// Crystals are only spent here. Earning extra crystals happens in three receipt-guarded places:
// Seals (games/rewards.ts), the daily study bonus and mistake repair (crystalBonuses, called from recordStudyAnswer).
import catalog from './treasures.json' with { type: 'json' }
import { INGREDIENTS, POTIONS, have, ingredientById, potionById, potionCount, vault, localDay, luckRemaining, consumeLuck, type Rarity } from './alchemy'
import {guardianPresentation} from './guardian-identity'
import { object } from './sanctuary'
import type { JsonObject, WorkspaceState } from './workspace'

export type TreasureKind = 'accessory' | 'furniture' | 'decor' | 'toy'
export type Treasure = { id: string; name: string; kind: TreasureKind; rarity: Rarity; collection: 'scholar' | 'aurelia' | 'solstice'; art: string }
export const TREASURES = catalog as Treasure[]
export const treasureById = new Map(TREASURES.map(t => [t.id, t]))

export const ITEM_PRICE: Record<Rarity, number> = { common: 3, enchanted: 6, rare: 10, arcane: 18, celestial: 30 }
export const INGREDIENT_PRICE: Record<Rarity, number> = { common: 2, enchanted: 4, rare: 6, arcane: 9, celestial: 14 }
export const CHEST_PRICE = 12
export const EARN = { seal: 5, daily: 2, repair: 1 } as const
export const MAX_ACCESSORIES = 3
export const MAX_DECOR = 8
// Buying a ready-made potion costs its ingredients plus a small brewer's fee, so brewing it yourself is always cheaper.
export const potionPrice = (id: string) => {
  const p = potionById.get(id)
  return p ? Object.entries(p.cost).reduce((sum, [ing, n]) => sum + INGREDIENT_PRICE[ingredientById.get(ing)!.rarity] * n, 0) + 3 : 0
}
export const itemPrice = (id: string) => { const t = treasureById.get(id); return t ? ITEM_PRICE[t.rarity] : 0 }

export type TreasureColor={mode:'original'}|{mode:'guardian';guardianId:string;color:string;hue:number}|{mode:'custom';color:string}
export const ORIGINAL_COLOR:TreasureColor={mode:'original'}
export const TREASURE_PALETTES={amethyst:'#b79ad9',forest:'#679c76',ruby:'#c45b75',sapphire:'#6199d4',teal:'#56b4b0',amber:'#dba76a',rose:'#e7a9c9',moonlight:'#bbc5e2'} as const
function validColor(raw:unknown):raw is TreasureColor {if(!raw||typeof raw!=='object')return false;const c=raw as Record<string,unknown>;return c.mode==='original'||((c.mode==='custom'||c.mode==='guardian')&&typeof c.color==='string'&&/^#[0-9a-f]{6}$/i.test(c.color)&&(c.mode==='custom'||(typeof c.guardianId==='string'&&typeof c.hue==='number'&&Number.isFinite(c.hue))))}
export type Treasury = { schemaVersion: 1; owned: Record<string, true>; wardrobe: Record<string, string[]>; decor: string[]; colors:Record<string,TreasureColor>; chestsOpened: number }
export function readTreasury(state: WorkspaceState): Pick<Treasury, 'owned' | 'wardrobe' | 'decor' | 'colors'> {
  const raw = object(state.inventory.treasuryV1)
  const wardrobe = object(raw.wardrobe)
  return {
    owned: object(raw.owned) as unknown as Record<string, true>,
    wardrobe: Object.fromEntries(Object.entries(wardrobe).map(([g, ids]) => [g, Array.isArray(ids) ? ids.filter(id => typeof id === 'string') as string[] : []])),
    colors:Object.fromEntries(Object.entries(object(raw.colors)).filter((entry):entry is [string,TreasureColor]=>validColor(entry[1]))),
    decor: Array.isArray(raw.decor) ? (raw.decor as unknown[]).filter(id => typeof id === 'string') as string[] : [],
  }
}
function treasury(state: WorkspaceState): Treasury {
  const r = readTreasury(state)
  const t: Treasury = { ...object(state.inventory.treasuryV1), schemaVersion: 1, owned: r.owned, wardrobe: r.wardrobe, decor: r.decor, colors:r.colors, chestsOpened: Math.max(0, Number(object(state.inventory.treasuryV1).chestsOpened) || 0) }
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
      spend(state, itemPrice(purchase.id)); treasury(state).owned[purchase.id] = true; break
    }
    case 'potion': {
      const p = potionById.get(purchase.id)
      if (!p || !p.active) throw Error('This potion is not sold yet.')
      spend(state, potionPrice(p.id)); const v = vault(state); v.potions[p.id] = potionCount(v, p.id) + 1; break
    }
    case 'ingredient': {
      const i = ingredientById.get(purchase.id)
      if (!i) throw Error('Unknown ingredient.')
      spend(state, INGREDIENT_PRICE[i.rarity]); const v = vault(state); v.ingredients[i.id] = have(v, i.id) + 1; break
    }
    case 'chest': spend(state, CHEST_PRICE); state.rewards.chests += 1; break
    default: throw Error('Unknown purchase.')
  }
  receiptOnce(state, opId)
  return true
}

// Treasure chest: one unowned treasure (weighted by rarity) plus three ingredients. rng is injectable for tests.
export const CHEST_WEIGHT: Record<Rarity, number> = { common: 54, enchanted: 26, rare: 13, arcane: 6, celestial: 1 }
export function chestOdds(state:WorkspaceState) {
  const owned=readTreasury(state).owned, pool=TREASURES.filter(t=>!owned[t.id])
  const boost=luckRemaining(state,'wishclover')>0
  const rows=(Object.keys(CHEST_WEIGHT) as Rarity[]).filter(r=>pool.some(t=>t.rarity===r)).map(r=>({rarity:r,weight:CHEST_WEIGHT[r]*(boost&&(r==='arcane'||r==='celestial')?2:1)}))
  const total=rows.reduce((n,r)=>n+r.weight,0)
  return rows.map(r=>({rarity:r.rarity,probability:r.weight/total}))
}
export type ChestLoot = { treasure?: string; ingredients: string[]; crystals: number }
export function openChest(state: WorkspaceState, opId: string, rng: () => number = Math.random): ChestLoot | false {
  if (state.rewards.receipts['vault:op:' + opId]) return false
  if (state.rewards.chests < 1) throw Error('You have no treasure chests.')
  const t = treasury(state)
  const pool = TREASURES.filter(x => !t.owned[x.id])
  const loot: ChestLoot = { ingredients: [], crystals: 0 }
  if (pool.length) {
    const odds=chestOdds(state)
    let roll=rng()
    const rarity=(odds.find(row=>(roll-=row.probability)<0)??odds[odds.length-1]).rarity
    const eligible=pool.filter(item=>item.rarity===rarity)
    const pick=eligible[Math.min(eligible.length-1,Math.max(0,Math.floor(rng()*eligible.length)))]
    t.owned[pick.id] = true; loot.treasure = pick.id
    consumeLuck(state,'wishclover')
  } else { loot.crystals = 8; state.rewards.crystals += 8 }
  const v = vault(state), common = INGREDIENTS.filter(i => i.rarity !== 'celestial')
  for (let n = 0; n < 3; n++) { const i = common[Math.min(common.length - 1, Math.floor(rng() * common.length))]; v.ingredients[i.id] = have(v, i.id) + 1; loot.ingredients.push(i.id) }
  state.rewards.chests -= 1; t.chestsOpened += 1
  receiptOnce(state, opId)
  return loot
}

// Wardrobe: up to three accessories per Guardian. An accessory is worn by one Guardian at a time.
export function toggleAccessory(state: WorkspaceState, guardianId: string, id: string) {
  const item = treasureById.get(id)
  if (!item || item.kind !== 'accessory') throw Error('Not an accessory.')
  if (!owns(state, id)) throw Error('You do not own this yet.')
  if (!Object.hasOwn(state.guardians, guardianId)) throw Error('Unknown Guardian.')
  const t = treasury(state), worn = t.wardrobe[guardianId] ?? []
  if (worn.includes(id)) { t.wardrobe[guardianId] = worn.filter(x => x !== id); return 'removed' as const }
  if (worn.length >= MAX_ACCESSORIES) throw Error('A Guardian can wear up to ' + MAX_ACCESSORIES + ' accessories.')
  for (const g of Object.keys(t.wardrobe)) t.wardrobe[g] = t.wardrobe[g].filter(x => x !== id)
  t.wardrobe[guardianId] = [...(t.wardrobe[guardianId] ?? []), id]
  return 'worn' as const
}
export const wornBy = (state: WorkspaceState, guardianId: string) => (readTreasury(state).wardrobe[guardianId] ?? []).filter(id => treasureById.get(id)?.kind === 'accessory')

// Sanctuary décor: up to eight furniture, décor or toy pieces placed in the Sanctuary.
export function toggleDecor(state: WorkspaceState, id: string) {
  const item = treasureById.get(id)
  if (!item || item.kind === 'accessory') throw Error('Not a Sanctuary piece.')
  if (!owns(state, id)) throw Error('You do not own this yet.')
  const t = treasury(state)
  if (t.decor.includes(id)) { t.decor = t.decor.filter(x => x !== id); return 'removed' as const }
  if (t.decor.length >= MAX_DECOR) throw Error('The Sanctuary has room for ' + MAX_DECOR + ' pieces.')
  t.decor = [...t.decor, id]
  return 'placed' as const
}
export const placedDecor = (state: WorkspaceState) => readTreasury(state).decor.filter(id => { const t = treasureById.get(id); return !!t && t.kind !== 'accessory' })

// Extra crystals, called inside recordStudyAnswer for a CORRECT non-guided answer. Returns notices.
export function crystalBonuses(state: WorkspaceState, questionId: string, hadEarlierMistake: boolean, now = Date.now()) {
  const notes: string[] = []
  const daily = 'vault:daily:' + localDay(now)
  if (!state.rewards.receipts[daily]) { state.rewards.receipts[daily] = true; const amount=EARN.daily*(consumeLuck(state,'fortune')?2:1); state.rewards.crystals += amount; notes.push('Daily study bonus +' + amount + ' crystals') }
  if (hadEarlierMistake) {
    const repair = 'vault:repair:' + questionId
    if (!state.rewards.receipts[repair]) { state.rewards.receipts[repair] = true; const amount=EARN.repair+(consumeLuck(state,'mending')?1:0); state.rewards.crystals += amount; notes.push('Mistake repaired +' + amount + (amount===1?' crystal':' crystals')) }
  }
  return notes
}
export const sellablePotions = () => POTIONS.filter(p => p.active)

export function treasureColor(state:WorkspaceState,id:string):TreasureColor{return readTreasury(state).colors[id]??ORIGINAL_COLOR}
export function guardianTreasureColor(state:WorkspaceState,id:string):TreasureColor {
 if(!Object.hasOwn(state.guardians,id))throw Error('Choose an owned Guardian.')
 const p=guardianPresentation(id,object(state.guardians[id]))
 return {mode:'guardian',guardianId:id,color:p.accent,hue:p.hue}
}
export function recolorTreasure(state:WorkspaceState,id:string,choice:TreasureColor){
 if(!treasureById.has(id)||!owns(state,id))throw Error('You do not own this treasure.')
 if(!validColor(choice))throw Error('Invalid treasure palette.')
 const saved=choice.mode==='guardian'?guardianTreasureColor(state,choice.guardianId):choice.mode==='custom'?{mode:'custom' as const,color:choice.color.toLowerCase()}:ORIGINAL_COLOR
 treasury(state).colors[id]=saved
}
