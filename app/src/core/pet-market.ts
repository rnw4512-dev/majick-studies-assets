// The Pet Supplies Market: the Guardian care catalog (guardian-care.ts, prices and rules unchanged) laid out as a
// shop with painted pictures, shelves and each Guardian's favorite. Pictures are the owner's original ChatGPT art
// already in the app (Sanctuary furniture and toys, care props, Arcade puzzles); `standIn` marks a close match used
// until a picture made for that item arrives (docs/art-requests/pet-supplies-market.md).
import { CARE_CATALOG, careInventory, careOwned, favoriteItem, type CareItem } from './guardian-care'
import { guardianView } from './sanctuary'
import type { WorkspaceState } from './workspace'

export type Shelf = 'food' | 'grooming' | 'toys' | 'comfort'
export const SHELVES: [Shelf, string][] = [
  ['food', 'Food & treats'],
  ['grooming', 'Grooming'],
  ['toys', 'Toys'],
  ['comfort', 'Comfort'],
]
export type MarketArt = { art: string; shelf: Shelf; standIn?: true }
export const MARKET_ART: Record<string, MarketArt> = {
  'moonberry-meal': { art: 'assets/guardians/care/bowl-food.webp', shelf: 'food' },
  'starlight-treat': { art: 'assets/sanctuary/furniture/gift-box.webp', shelf: 'food', standIn: true },
  'moon-silver-brush': { art: 'assets/guardians/care/brush.webp', shelf: 'grooming' },
  'comet-ball': { art: 'assets/sanctuary/furniture/yarn-ball.webp', shelf: 'toys', standIn: true },
  'celestial-feather-wand': { art: 'assets/sanctuary/furniture/feather-toy.webp', shelf: 'toys' },
  'moonflower-plush': { art: 'assets/sanctuary/furniture/mouse-toy.webp', shelf: 'toys' },
  'rune-puzzle': { art: 'assets/scenes/arcade/puzzle-rune-tiles.webp', shelf: 'toys' },
  'moonvine-plush': { art: 'assets/sanctuary/furniture/fish-toy.webp', shelf: 'toys', standIn: true },
  'ribbon-comet': { art: 'assets/scenes/arcade/feather-lilac-plume.webp', shelf: 'toys', standIn: true },
  'crystal-bubble-orb': { art: 'assets/sanctuary/furniture/star-orb.webp', shelf: 'toys' },
  'strategy-rune-tokens': { art: 'assets/scenes/arcade/puzzle-star-tokens.webp', shelf: 'toys' },
  'sunburst-ball': { art: 'assets/sanctuary/furniture/gold-ball.webp', shelf: 'toys' },
  'velvet-moon-cushion': { art: 'assets/sanctuary/furniture/cat-cave.webp', shelf: 'comfort' },
}

export type MarketWare = CareItem &
  MarketArt & {
    /** meals and treats on hand, or 1/0 for owned tools, toys and comfort items */
    have: number
    owned: boolean
    /** names of bonded Guardians whose favorite this is */
    lovedBy: string[]
  }

/** Read-only view of the market for this save: nothing here changes crystals or care. */
export function marketWares(state: WorkspaceState): MarketWare[] {
  const inventory = careInventory(state),
    owned = careOwned(state)
  const loves = new Map<string, string[]>()
  for (const [id, raw] of Object.entries(state.guardians)) {
    const fav = favoriteItem(state, id).id
    loves.set(fav, [...(loves.get(fav) ?? []), guardianView(id, raw).name])
  }
  return CARE_CATALOG.map(item => {
    const consumable = item.kind === 'consumable'
    return {
      ...item,
      ...MARKET_ART[item.id],
      have: consumable ? (inventory[item.id] ?? 0) : owned.includes(item.id) ? 1 : 0,
      owned: !consumable && owned.includes(item.id),
      lovedBy: loves.get(item.id) ?? [],
    }
  })
}

// Opening the Atelier on the market from elsewhere (the Sanctuary care panel): a one-shot hint, read once.
let wanted: string | undefined
export const openMarketNext = () => (wanted = 'supplies')
export const openAvatarNext = () => (wanted = 'avatar')
export function takeAtelierTab() {
  const t = wanted
  wanted = undefined
  return t
}
