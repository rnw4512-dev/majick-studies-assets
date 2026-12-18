import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  chestOdds,
  CHEST_PRICE,
  EARN,
  INGREDIENT_PRICE,
  TREASURES,
  buy,
  countDailyAnswer,
  dailyProgress,
  repairCrystal,
  setTreasureColor,
  treasureColor,
  itemPrice,
  openChest,
  placedDecor,
  potionPrice,
  readTreasury,
  toggleAccessory,
  toggleDecor,
  wornBy,
  MAX_DECOR,
} from '../src/core/treasury'
import {
  POTIONS,
  have,
  ingredientById,
  localDay,
  luckLeft,
  potionCount,
  readVault,
  usePotion,
  vault,
} from '../src/core/alchemy'
import { grantSeal } from '../src/core/games/rewards'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'

const fresh = (crystals = 0) => {
  const s = newWorkspace('scholar', '2026-12-06T00:00:00Z').state
  s.rewards.crystals = crystals
  return s
}
const withGuardians = (s: WorkspaceState) => {
  s.guardians.a = { type: 'luna', displayName: 'Velora' }
  s.guardians.b = { type: 'corvin', displayName: 'Corvin' }
  s.sanctuary.activeGuardianId = 'a'
  return s
}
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
    const s = fresh(50),
      price = itemPrice(accessory.id)
    expect(buy(s, { kind: 'item', id: accessory.id }, 'o1')).toBe(true)
    expect(buy(s, { kind: 'item', id: accessory.id }, 'o1')).toBe(false)
    expect(s.rewards.crystals).toBe(50 - price)
    expect(readTreasury(s).owned[accessory.id]).toBe(true)
    expect(() => buy(s, { kind: 'item', id: accessory.id }, 'o2')).toThrow('already own')
  })
  it('refuses without enough crystals and leaves the save untouched', () => {
    const s = fresh(1),
      before = JSON.stringify(s)
    expect(() => buy(s, { kind: 'item', id: accessory.id }, 'o1')).toThrow('Not enough crystals')
    expect(() => buy(s, { kind: 'chest', id: 'chest' }, 'o2')).toThrow('Not enough crystals')
    expect(JSON.stringify(s)).toBe(before)
  })
  it('sells active potions, ingredients and chests', () => {
    const s = fresh(200),
      active = POTIONS.find(p => p.active)!,
      inactive = POTIONS.find(p => !p.active)!
    buy(s, { kind: 'potion', id: active.id }, 'p1')
    expect(potionCount(readVault(s), active.id)).toBe(1)
    expect(() => buy(s, { kind: 'potion', id: inactive.id }, 'p2')).toThrow()
    buy(s, { kind: 'ingredient', id: 'moon-lily' }, 'i1')
    expect(have(readVault(s), 'moon-lily')).toBe(1)
    buy(s, { kind: 'chest', id: 'chest' }, 'c1')
    expect(s.rewards.chests).toBe(1)
    expect(s.rewards.crystals).toBe(
      200 - potionPrice(active.id) - INGREDIENT_PRICE[ingredientById.get('moon-lily')!.rarity] - CHEST_PRICE,
    )
  })
})

describe('chests', () => {
  it('give one unowned treasure and three ingredients, once per op', () => {
    const s = fresh()
    s.rewards.chests = 2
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
    const loot = openChest(s, 'last', () => 0.5)
    expect(loot && loot.treasure).toBeUndefined()
    expect(s.rewards.crystals).toBe(crystals + 8)
  })
})

describe('chest odds', () => {
  it('use the original rarity table normalised over remaining rarities, doubled by Wishclover', () => {
    const s = fresh()
    const odds = chestOdds(s),
      total = 26 + 13 + 6 + 1
    expect(odds.map(o => o.rarity)).toEqual(['enchanted', 'rare', 'arcane', 'celestial'])
    expect(odds.find(o => o.rarity === 'celestial')!.probability).toBeCloseTo(1 / total)
    expect(odds.reduce((n, o) => n + o.probability, 0)).toBeCloseTo(1)
    vault(s).effects.timers.wishclover = 1
    expect(chestOdds(s).find(o => o.rarity === 'celestial')!.probability).toBeCloseTo(2 / (26 + 13 + 12 + 2))
  })
  it('drop rarities you already own completely', () => {
    const s = fresh(1000)
    for (const t of TREASURES.filter(t => t.rarity === 'celestial')) buy(s, { kind: 'item', id: t.id }, 'own-' + t.id)
    expect(chestOdds(s).some(o => o.rarity === 'celestial')).toBe(false)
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

const stock = (s: WorkspaceState, id: string) => {
  const v = vault(s)
  v.potions[id] = potionCount(v, id) + 1
}
describe('earning', () => {
  it('pays the daily bonus on the fifth answer of a local day, once', () => {
    const s = fresh(),
      now = Date.UTC(2026, 11, 6, 15)
    for (let n = 1; n <= 4; n++) {
      expect(countDailyAnswer(s, now)).toBe(0)
      expect(dailyProgress(s, now)).toBe(n)
    }
    expect(countDailyAnswer(s, now)).toBe(EARN.daily)
    expect(countDailyAnswer(s, now)).toBe(0)
    expect(s.rewards.crystals).toBe(EARN.daily)
    expect(s.rewards.receipts['vault:daily:' + localDay(now)]).toBe(true)
    expect(dailyProgress(s, now + 86400e3)).toBe(0)
  })
  it('repairs once per question', () => {
    const s = fresh()
    expect(repairCrystal(s, 'q2')).toBe(EARN.repair)
    expect(repairCrystal(s, 'q2')).toBe(0)
    expect(s.rewards.crystals).toBe(EARN.repair)
  })
  it('gives Seal crystals once', () => {
    const s = fresh()
    expect(grantSeal(s, 'hex-breaker', 9, 10)).toBe(true)
    expect(grantSeal(s, 'hex-breaker', 10, 10)).toBe(false)
    expect(s.rewards.crystals).toBe(EARN.seal)
  })
})

describe('luck potions', () => {
  it('Fortune doubles the next daily bonus only', () => {
    const s = fresh(),
      now = Date.UTC(2026, 11, 6, 15)
    stock(s, 'fortune-philter')
    expect(usePotion(s, 'fortune-philter', undefined, now, 'f').ok).toBe(true)
    for (let n = 0; n < 5; n++) countDailyAnswer(s, now)
    expect(s.rewards.crystals).toBe(2 * EARN.daily)
    expect(luckLeft(s, 'fortune')).toBe(0)
  })
  it('Mending adds +1 to the next three repairs', () => {
    const s = fresh()
    stock(s, 'mending-draught')
    usePotion(s, 'mending-draught', undefined, 0, 'm')
    for (const q of ['a', 'b', 'c', 'd']) repairCrystal(s, q)
    expect(s.rewards.crystals).toBe(4 * EARN.repair + 3)
  })
  it('Wishclover is spent by one chest and cannot stack', () => {
    const s = fresh()
    s.rewards.chests = 2
    stock(s, 'wishclover-brew')
    stock(s, 'wishclover-brew')
    expect(usePotion(s, 'wishclover-brew', undefined, 0, 'w1').ok).toBe(true)
    expect(usePotion(s, 'wishclover-brew', undefined, 0, 'w2').ok).toBe(false)
    const lucky = openChest(s, 'c1', () => 0.999)
    expect(lucky && lucky.lucky).toBe(true)
    expect(luckLeft(s, 'wishclover')).toBe(0)
    const plain = openChest(s, 'c2', () => 0.5)
    expect(plain && plain.lucky).toBeUndefined()
  })
})

describe('colours', () => {
  it('stores original, palette and Guardian-match colours for owned treasures only', () => {
    const s = withGuardians(fresh(100))
    expect(() => setTreasureColor(s, accessory.id, { mode: 'palette', color: '#c45b75' })).toThrow('do not own')
    buy(s, { kind: 'item', id: accessory.id }, 'b')
    const before = s.rewards.crystals
    expect(setTreasureColor(s, accessory.id, { mode: 'palette', color: '#C45B75' })).toEqual({
      mode: 'palette',
      color: '#c45b75',
    })
    const match = setTreasureColor(s, accessory.id, { mode: 'guardian', guardianId: 'a', color: '#000000', hue: 999 })
    expect(match.mode).toBe('guardian')
    expect(match.mode === 'guardian' && match.color).toMatch(/^#[0-9a-f]{6}$/)
    expect(match.mode === 'guardian' && match.color).not.toBe('#000000')
    expect(() => setTreasureColor(s, accessory.id, { mode: 'palette', color: 'red' })).toThrow()
    setTreasureColor(s, accessory.id, { mode: 'original' })
    expect(treasureColor(s, accessory.id)).toEqual({ mode: 'original' })
    expect(s.rewards.crystals).toBe(before)
  })
  it('ignores malformed saved colours', () => {
    const s = fresh()
    s.inventory.treasuryV1 = {
      owned: { [accessory.id]: true },
      colors: { [accessory.id]: { mode: 'palette', color: 'url(x)' } },
    }
    expect(treasureColor(s, accessory.id)).toEqual({ mode: 'original' })
  })
})
