import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CHEST_PRICE, CHEST_WEIGHT, chestOdds, EARN, INGREDIENT_PRICE, TREASURES, buy, crystalBonuses, itemPrice, openChest, placedDecor, potionPrice, readTreasury, toggleAccessory, toggleDecor, wornBy, MAX_DECOR,guardianTreasureColor,recolorTreasure,treasureColor } from '../src/core/treasury'
import { POTIONS, have, ingredientById, localDay, potionCount, readVault, vault, usePotion, luckRemaining } from '../src/core/alchemy'
import {recolorPixels} from '../src/core/treasure-color'
import { grantSeal } from '../src/core/games/rewards'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'

const fresh = (crystals = 0) => { const s = newWorkspace('scholar', '2026-12-06T00:00:00Z').state; s.rewards.crystals = crystals; return s }
const withGuardians = (s: WorkspaceState) => { s.guardians.a = { type: 'luna', displayName: 'Velora' }; s.guardians.b = { type: 'corvin', displayName: 'Corvin' }; s.sanctuary.activeGuardianId = 'a'; return s }
const accessory = TREASURES.find(t => t.kind === 'accessory')!
const accessories = TREASURES.filter(t => t.kind === 'accessory')
const pieces = TREASURES.filter(t => t.kind !== 'accessory')

describe('catalog', () => {
  it('has 77 treasures with unique ids, all four kinds and shipped art', () => {
    expect(TREASURES).toHaveLength(77)
    expect(new Set(TREASURES.map(t => t.id)).size).toBe(77)
    expect(new Set(TREASURES.map(t => t.kind))).toEqual(new Set(['accessory', 'furniture', 'decor', 'toy']))
    for (const t of TREASURES) expect(existsSync(join(__dirname, '..', 'public', t.art)), t.art).toBe(true)
  })
  it('prices by rarity, and buying a potion always costs more than brewing it', () => {
    expect(TREASURES.every(t => [6, 10, 18, 30].includes(itemPrice(t.id)))).toBe(true)
    for (const p of POTIONS) expect(potionPrice(p.id)).toBeGreaterThan(3)
  })
})

describe('buying', () => {
  it('spends crystals and adds the item once; a repeated op does nothing', () => {
    const s = fresh(50), price = itemPrice(accessory.id)
    expect(buy(s, { kind: 'item', id: accessory.id }, 'o1')).toBe(true)
    expect(buy(s, { kind: 'item', id: accessory.id }, 'o1')).toBe(false)
    expect(s.rewards.crystals).toBe(50 - price)
    expect(readTreasury(s).owned[accessory.id]).toBe(true)
    expect(() => buy(s, { kind: 'item', id: accessory.id }, 'o2')).toThrow('already own')
  })
  it('refuses without enough crystals and leaves the save untouched', () => {
    const s = fresh(1), before = JSON.stringify(s)
    expect(() => buy(s, { kind: 'item', id: accessory.id }, 'o1')).toThrow('Not enough crystals')
    expect(() => buy(s, { kind: 'chest', id: 'chest' }, 'o2')).toThrow('Not enough crystals')
    expect(JSON.stringify(s)).toBe(before)
  })
  it('sells active potions, ingredients and chests', () => {
    const s = fresh(200), active = POTIONS.find(p => p.active)!, inactive = POTIONS.find(p => !p.active)!
    buy(s, { kind: 'potion', id: active.id }, 'p1')
    expect(potionCount(readVault(s), active.id)).toBe(1)
    expect(() => buy(s, { kind: 'potion', id: inactive.id }, 'p2')).toThrow()
    buy(s, { kind: 'ingredient', id: 'moon-lily' }, 'i1')
    expect(have(readVault(s), 'moon-lily')).toBe(1)
    buy(s, { kind: 'chest', id: 'chest' }, 'c1')
    expect(s.rewards.chests).toBe(1)
    expect(s.rewards.crystals).toBe(200 - potionPrice(active.id) - INGREDIENT_PRICE[ingredientById.get('moon-lily')!.rarity] - CHEST_PRICE)
  })
})

describe('chests', () => {
  it('give one unowned treasure and three ingredients, once per op', () => {
    const s = fresh(); s.rewards.chests = 2
    const loot = openChest(s, 'c1', () => 0)
    expect(loot && loot.treasure).toBeTruthy()
    expect(loot && loot.ingredients).toHaveLength(3)
    expect(openChest(s, 'c1', () => 0)).toBe(false)
    expect(s.rewards.chests).toBe(1)
    const again = openChest(s, 'c2', () => 0)
    expect(again && again.treasure).not.toBe(loot && loot.treasure)
  })
  it('refuse with no chests, and pay crystals once everything is owned', () => {
    const s = fresh()
    expect(() => openChest(s, 'x')).toThrow()
    s.rewards.chests = 1
    s.rewards.crystals = 30 * TREASURES.length
    for (const t of TREASURES) buy(s, { kind: 'item', id: t.id }, 'own-' + t.id)
    const crystals = s.rewards.crystals
    const loot = openChest(s, 'last', () => .5)
    expect(loot && loot.treasure).toBeUndefined()
    expect(s.rewards.crystals).toBe(crystals + 8)
  })
})

describe('wardrobe and décor', () => {
  it('lets a Guardian wear up to three owned accessories, one wearer at a time', () => {
    const s = withGuardians(fresh(500))
    expect(() => toggleAccessory(s, 'a', accessory.id)).toThrow('do not own')
    accessories.slice(0, 4).forEach((t, i) => buy(s, { kind: 'item', id: t.id }, 'w' + i))
    for (const t of accessories.slice(0, 3)) expect(toggleAccessory(s, 'a', t.id)).toBe('worn')
    expect(() => toggleAccessory(s, 'a', accessories[3].id)).toThrow('up to 3')
    expect(toggleAccessory(s, 'b', accessories[0].id)).toBe('worn')
    expect(wornBy(s, 'a')).toEqual(accessories.slice(1, 3).map(t => t.id))
    expect(wornBy(s, 'b')).toEqual([accessories[0].id])
    expect(toggleAccessory(s, 'b', accessories[0].id)).toBe('removed')
    expect(() => toggleAccessory(s, 'a', pieces[0].id)).toThrow()
  })
  it('places up to eight Sanctuary pieces', () => {
    const s = fresh(1000)
    pieces.slice(0, MAX_DECOR + 1).forEach((t, i) => buy(s, { kind: 'item', id: t.id }, 'd' + i))
    for (const t of pieces.slice(0, MAX_DECOR)) expect(toggleDecor(s, t.id)).toBe('placed')
    expect(() => toggleDecor(s, pieces[MAX_DECOR].id)).toThrow()
    expect(toggleDecor(s, pieces[0].id)).toBe('removed')
    expect(placedDecor(s)).toHaveLength(MAX_DECOR - 1)
    expect(() => toggleDecor(s, accessory.id)).toThrow()
  })
})

describe('earning', () => {
  it('pays the daily bonus once per local day and repairs once per question', () => {
    const s = fresh(), now = Date.UTC(2026, 11, 6, 15)
    expect(crystalBonuses(s, 'q1', false, now)).toHaveLength(1)
    expect(crystalBonuses(s, 'q2', true, now)).toEqual(['Mistake repaired +1 crystal'])
    expect(crystalBonuses(s, 'q2', true, now)).toEqual([])
    expect(s.rewards.crystals).toBe(EARN.daily + EARN.repair)
    expect(s.rewards.receipts['vault:daily:' + localDay(now)]).toBe(true)
    crystalBonuses(s, 'q3', false, now + 86400e3)
    expect(s.rewards.crystals).toBe(2 * EARN.daily + EARN.repair)
  })
  it('gives Seal crystals once', () => {
    const s = fresh()
    expect(grantSeal(s, 'hex-breaker', 9, 10)).toBe(true)
    expect(grantSeal(s, 'hex-breaker', 10, 10)).toBe(false)
    expect(s.rewards.crystals).toBe(EARN.seal)
  })
})

describe('canonical Luck integration',()=>{
 const now=Date.UTC(2026,11,6,15)
 function activate(s:WorkspaceState,id:string){vault(s).potions[id]=2;expect(usePotion(s,id,undefined,now,'activate-'+id).ok).toBe(true);expect(usePotion(s,id,undefined,now,'again-'+id).ok).toBe(false);expect(potionCount(readVault(s),id)).toBe(1)}
 it('uses legacy rarity weights normalized over available rarities, and consumes Wishclover once',()=>{
  const s=fresh();expect(CHEST_WEIGHT).toEqual({common:54,enchanted:26,rare:13,arcane:6,celestial:1})
  const before=chestOdds(s);activate(s,'wishclover-brew');const after=chestOdds(s)
  expect(after.reduce((sum,x)=>sum+x.probability,0)).toBeCloseTo(1)
  const odds=(rows:typeof before,r:string)=>rows.find(x=>x.rarity===r)!.probability
  expect(odds(after,'arcane')/odds(after,'rare')).toBeCloseTo(2*odds(before,'arcane')/odds(before,'rare'))
  expect(()=>openChest(s,'empty')).toThrow();expect(luckRemaining(s,'wishclover')).toBe(1)
  s.rewards.chests=1;expect(openChest(s,'first',()=>.99)).toBeTruthy();expect(luckRemaining(s,'wishclover')).toBe(0);expect(openChest(s,'first')).toBe(false)
 })
 it('doubles one daily bonus and boosts exactly three unique repairs, without XP or duplicate receipts',()=>{
  const s=fresh();activate(s,'fortune-philter');activate(s,'mending-draught')
  crystalBonuses(s,'a',true,now);expect(s.rewards.crystals).toBe(6)
  crystalBonuses(s,'a',true,now);expect(s.rewards.crystals).toBe(6)
  crystalBonuses(s,'b',true,now);crystalBonuses(s,'c',true,now);crystalBonuses(s,'d',true,now)
  expect(s.rewards.crystals).toBe(11);expect(luckRemaining(s,'mending')).toBe(0);expect(luckRemaining(s,'fortune')).toBe(0)
  crystalBonuses(s,'e',false,now+86400e3);expect(s.rewards.crystals).toBe(13);expect(s.rewards.xp).toBe(0)
 })
})

it('persists individual palette snapshots in the existing treasury, preserves purchases and costs nothing',()=>{
 const s=withGuardians(fresh(100));s.guardians.a={type:'luna',accent:'#b79ad9',hue:0};s.guardians.b={type:'luna',accent:'#8eb7e8',hue:72}
 buy(s,{kind:'item',id:accessory.id},'buy');toggleAccessory(s,'b',accessory.id)
 const balance=s.rewards.crystals,guardians=structuredClone(s.guardians),choice=guardianTreasureColor(s,'b')
 recolorTreasure(s,accessory.id,choice);expect(treasureColor(s,accessory.id)).toEqual(choice);expect(treasureColor(s,accessory.id)).not.toEqual(guardianTreasureColor(s,'a'))
 expect(treasureColor(JSON.parse(JSON.stringify(s)),accessory.id)).toEqual(choice)
 expect(wornBy(s,'b')).toEqual([accessory.id]);expect(s.guardians).toEqual(guardians);expect(s.rewards.crystals).toBe(balance)
 recolorTreasure(s,accessory.id,{mode:'original'});expect(treasureColor(s,accessory.id)).toEqual({mode:'original'})
 expect(()=>recolorTreasure(s,pieces[0].id,choice)).toThrow()
})
it('selectively recolors amber shadows without changing gold highlights, alpha or neutral highlights',()=>{
 const pixels=new Uint8ClampedArray([147,83,29,255,210,165,70,255,248,248,248,255,0,0,0,0]);const before=[...pixels]
 recolorPixels(pixels,{mode:'custom',color:'#6199d4'})
 expect([...pixels.slice(0,3)]).not.toEqual(before.slice(0,3));expect([...pixels.slice(3)]).toEqual(before.slice(3))
})
