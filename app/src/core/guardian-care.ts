// Guardian care, restored from the original app's guardian-care-economy.js (current-site, frozen): six optional
// needs, care actions with the same amounts, the Moon Crystal Boutique, favorite toys and personal beds.
// Care never decays: returning after days away never creates a hidden care debt (original rule).
// Imported originals are read through, never copied wholesale or deleted: needs from guardianCare, meals/treats from
// guardianInventory, toys from guardianOwned and beds from the v3311 bed assignments.
import { guardianPresentation, guardianFavorite } from './guardian-identity'
import type { Json, JsonObject, WorkspaceState } from './workspace'

const object = (v: Json | undefined): JsonObject => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const num = (v: Json | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const clamp = (v: number) => Math.max(25, Math.min(100, Math.round(v)))

export const NEEDS = ['hunger', 'hydration', 'energy', 'fun', 'grooming', 'affection'] as const
export type Need = (typeof NEEDS)[number]
export const NEED_LABEL: Record<Need, string> = {
  hunger: 'Food',
  hydration: 'Water',
  energy: 'Rest',
  fun: 'Play',
  grooming: 'Grooming',
  affection: 'Affection',
}
const DEFAULT_NEEDS: Record<Need, number> = {
  hunger: 82,
  hydration: 86,
  energy: 84,
  fun: 78,
  grooming: 86,
  affection: 82,
}

export type CareItem = {
  id: string
  name: string
  icon: string
  cost: number
  kind: 'consumable' | 'tool' | 'toy' | 'comfort'
  qty?: number
  desc: string
}
// The original catalog, minus the bell collar (Guardian dress-up lives in the Magic Vault wardrobe) and the
// Sanctuary upgrade token (no renderer for it yet).
export const CARE_CATALOG: CareItem[] = [
  {
    id: 'moonberry-meal',
    name: 'Moonberry Familiar Meals',
    icon: '✦',
    cost: 6,
    kind: 'consumable',
    qty: 3,
    desc: 'Three nourishing familiar meals. Used when you Feed a Guardian.',
  },
  {
    id: 'starlight-treat',
    name: 'Starlight Treats',
    icon: '☆',
    cost: 8,
    kind: 'consumable',
    qty: 3,
    desc: 'Three tiny celebratory treats that raise affection and fun.',
  },
  {
    id: 'moon-silver-brush',
    name: 'Moon-Silver Grooming Brush',
    icon: '☾',
    cost: 16,
    kind: 'tool',
    desc: 'Permanent grooming tool. Makes Brush & Groom available forever.',
  },
  {
    id: 'comet-ball',
    name: 'Comet Ball',
    icon: '◉',
    cost: 18,
    kind: 'toy',
    desc: 'An enchanted chase toy. Solstice especially loves it.',
  },
  {
    id: 'celestial-feather-wand',
    name: 'Celestial Feather Wand',
    icon: '✧',
    cost: 20,
    kind: 'toy',
    desc: 'A floating feather toy. Vesper gets a favorite-item bond bonus.',
  },
  {
    id: 'moonflower-plush',
    name: 'Moonflower Plush',
    icon: '❀',
    cost: 20,
    kind: 'toy',
    desc: 'A soft enchanted plush. Aurelia especially loves it.',
  },
  {
    id: 'rune-puzzle',
    name: 'Rune Puzzle',
    icon: '◇',
    cost: 22,
    kind: 'toy',
    desc: 'A reusable puzzle toy. Cascade gets a favorite-item bond bonus.',
  },
  {
    id: 'velvet-moon-cushion',
    name: 'Velvet Moon Cushion',
    icon: '☾',
    cost: 24,
    kind: 'comfort',
    desc: 'A permanent velvet comfort item. Velora especially loves it.',
  },
  {
    id: 'moonvine-plush',
    name: 'Moonvine Plush',
    icon: '❀',
    cost: 20,
    kind: 'toy',
    desc: 'A soft moonvine fawn plush. Briar treats it like a tiny garden companion.',
  },
  {
    id: 'ribbon-comet',
    name: 'Ribbon Comet Toy',
    icon: '🎐',
    cost: 18,
    kind: 'toy',
    desc: 'A fast enchanted ribbon toy made for Zephyr’s momentum bursts.',
  },
  {
    id: 'crystal-bubble-orb',
    name: 'Crystal Bubble Orb',
    icon: '◌',
    cost: 20,
    kind: 'toy',
    desc: 'A floating reflective orb that Prism can chase and watch shimmer.',
  },
  {
    id: 'strategy-rune-tokens',
    name: 'Strategy Rune Tokens',
    icon: '♟',
    cost: 22,
    kind: 'toy',
    desc: 'A set of moving rune pieces. Rook gets a favorite-item bond bonus.',
  },
  {
    id: 'sunburst-ball',
    name: 'Sunburst Ball',
    icon: '☀',
    cost: 18,
    kind: 'toy',
    desc: 'A warm glowing ball that Solara loves to nudge around the Sanctuary.',
  },
]
const STARTER_TOY = 'starter-ribbon-toy'
const itemById = new Map(CARE_CATALOG.map(i => [i.id, i]))

function legacyAccount(state: WorkspaceState) {
  return object(object(object(state.extensions.legacyImportV1).fields).majickAccount)
}
function legacyNeeds(state: WorkspaceState, id: string) {
  return object(object(object(legacyAccount(state).guardianCare).guardians)[id])
}

// ---- inventory (meals, treats) and owned items (tools, toys, comfort) ----
function legacyInventory(state: WorkspaceState): Record<string, number> {
  const raw = legacyAccount(state).guardianInventory,
    out: Record<string, number> = {}
  if (Array.isArray(raw)) {
    for (const id of raw) if (typeof id === 'string') out[id] = (out[id] ?? 0) + 1
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const n = num(v)
      if (n !== undefined && n > 0) out[k] = Math.floor(n)
    }
  }
  return out
}
function legacyOwned(state: WorkspaceState): string[] {
  const raw = legacyAccount(state).guardianOwned
  if (Array.isArray(raw)) return raw.filter((x): x is string => typeof x === 'string')
  if (typeof raw === 'string' && raw.trim()) return [raw.trim()]
  if (raw && typeof raw === 'object') {
    const items = (raw as JsonObject).items
    if (Array.isArray(items)) return items.filter((x): x is string => typeof x === 'string')
    return Object.entries(raw)
      .filter(([, v]) => !!v)
      .map(([k]) => k)
  }
  return []
}
export function careInventory(state: WorkspaceState): Record<string, number> {
  const saved = state.sanctuary.careInventory
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(saved)) {
      const n = num(v)
      if (n !== undefined && n >= 0) out[k] = Math.floor(n)
    }
    return out
  }
  return legacyInventory(state)
}
export function careOwned(state: WorkspaceState): string[] {
  const saved = state.sanctuary.careOwned
  const list = Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string') : legacyOwned(state)
  return [...new Set([STARTER_TOY, ...list])]
}
const owns = (state: WorkspaceState, id: string) => careOwned(state).includes(id)
function setInventory(state: WorkspaceState, inv: Record<string, number>) {
  state.sanctuary.careInventory = inv
}
// Starlight Treats also arrive as a study reward (the owner's request); seeds from the imported inventory first.
export function grantCareItem(state: WorkspaceState, id: string, n = 1) {
  if (!itemById.has(id) || itemById.get(id)!.kind !== 'consumable' || !(n > 0)) return
  const inv = careInventory(state)
  inv[id] = (inv[id] ?? 0) + Math.floor(n)
  setInventory(state, inv)
}

// ---- needs, mood, beds, favorites ----
export function careNeeds(state: WorkspaceState, id: string): Record<Need, number> {
  const care = object(object(state.sanctuary.care)[id]),
    old = legacyNeeds(state, id)
  return Object.fromEntries(NEEDS.map(k => [k, clamp(num(care[k]) ?? num(old[k]) ?? DEFAULT_NEEDS[k])])) as Record<
    Need,
    number
  >
}
export function careMood(needs: Record<Need, number>) {
  const avg = NEEDS.reduce((n, k) => n + needs[k], 0) / NEEDS.length
  return avg >= 88
    ? { label: 'Radiant', icon: '✦' }
    : avg >= 74
      ? { label: 'Content', icon: '☾' }
      : avg >= 60
        ? { label: 'Cozy', icon: '♡' }
        : { label: 'Ready for a little care', icon: '✧' }
}
export function favoriteItem(state: WorkspaceState, id: string) {
  const f = guardianFavorite(object(state.guardians[id]))
  const fav = f && itemById.has(f.id) ? f.id : 'celestial-feather-wand'
  return { id: fav, label: f && f.id === fav ? f.label : itemById.get(fav)!.name, owned: owns(state, fav) }
}
function bestToy(state: WorkspaceState, id: string) {
  const fav = favoriteItem(state, id)
  if (fav.owned) return fav.id
  return (
    CARE_CATALOG.filter(i => i.kind === 'toy' || i.kind === 'comfort')
      .map(i => i.id)
      .find(t => owns(state, t)) ?? STARTER_TOY
  )
}
const BED_LABEL: Record<string, string> = { 'bed-west': 'Moonstone Bed', 'bed-east': 'Amethyst Bed' }
export function personalBed(state: WorkspaceState, id: string) {
  const care = object(object(state.sanctuary.care)[id])
  const beds = object(object(object(object(state.extensions.legacyImportV1).fields).v3311).sanctuaryState)
    .bedAssignments as JsonObject | undefined
  const legacy = beds && typeof beds === 'object' ? Object.entries(beds).find(([, g]) => g === id)?.[0] : undefined
  const index = Object.keys(state.guardians).indexOf(id)
  const bed =
    typeof care.preferredBed === 'string'
      ? care.preferredBed
      : typeof legacyNeeds(state, id).preferredBed === 'string'
        ? String(legacyNeeds(state, id).preferredBed)
        : (legacy ??
          (index === 0 ? 'bed-west' : index === 1 ? 'bed-east' : 'guardian-bed-' + id.replace(/[^a-zA-Z0-9_-]/g, '-')))
  return {
    id: bed,
    label: BED_LABEL[bed] ?? (bed === 'velvet-moon-cushion' ? 'Velvet Moon Cushion' : 'Personal Crystal Nest'),
  }
}

// ---- actions ----
export type CareAction = 'feed' | 'water' | 'treat' | 'groom' | 'bathe' | 'play' | 'sleep' | 'affection'
export type CareResult = { action: CareAction; message: string; favoriteBonus?: boolean; toy?: string; bond: number }
function apply(
  state: WorkspaceState,
  id: string,
  changes: Partial<Record<Need | 'bond', number>>,
  action: CareAction,
  now: number,
) {
  const all = object(state.sanctuary.care),
    care = object(all[id]),
    needs = careNeeds(state, id)
  for (const k of NEEDS) care[k] = clamp(needs[k] + (changes[k] ?? 0))
  const bond = Math.max(0, changes.bond ?? 0)
  if (bond) {
    const p = object(state.guardians[id])
    p.bond = Math.max(0, (num(p.bond) ?? 0) + bond)
  }
  care.lastAction = action
  care.lastCareAt = new Date(now).toISOString()
  all[id] = care
  state.sanctuary.care = all
  return bond
}
export function performCare(
  state: WorkspaceState,
  id: string,
  action: CareAction,
  now = Date.now(),
  toyId?: string,
): CareResult {
  if (!Object.hasOwn(state.guardians, id) || !Number.isFinite(now))
    throw Error('That Guardian is not currently in your bonded roster.')
  const name = guardianPresentation(id, object(state.guardians[id])).name
  const take = (item: string) => {
    const inv = careInventory(state)
    if ((inv[item] ?? 0) < 1) return false
    inv[item]--
    setInventory(state, inv)
    return true
  }
  switch (action) {
    case 'feed':
      if (!take('moonberry-meal'))
        throw Error('You are out of Moonberry Familiar Meals. Visit the Moon Crystal Boutique.')
      return {
        action,
        bond: apply(state, id, { hunger: 34, affection: 3, bond: 3 }, action, now),
        message: name + ' happily finishes a Moonberry meal and looks noticeably more content.',
      }
    case 'water':
      return {
        action,
        bond: apply(state, id, { hydration: 38, bond: 1 }, action, now),
        message: name + ' drinks from the enchanted water basin. The water shimmers as they finish.',
      }
    case 'treat':
      if (!take('starlight-treat'))
        throw Error(
          'You are out of Starlight Treats. Earn them with your daily study goal or visit the Moon Crystal Boutique.',
        )
      return {
        action,
        bond: apply(state, id, { hunger: 10, fun: 8, affection: 12, bond: 4 }, action, now),
        message: name + ' takes the Starlight Treat and gives you a very pleased little reaction.',
      }
    case 'groom':
      if (!owns(state, 'moon-silver-brush'))
        throw Error('You need the Moon-Silver Grooming Brush from the Boutique first.')
      return {
        action,
        bond: apply(state, id, { grooming: 38, affection: 8, bond: 4 }, action, now),
        message: name + ' relaxes while you brush and groom them. Their coat and aura look immaculate.',
      }
    // New (owner request, Dec 9): a bubble bath in the Sanctuary basin, dried with the moon towel. Free like water;
    // a smaller grooming lift than the brush so the Boutique brush stays worthwhile.
    case 'bathe':
      return {
        action,
        bond: apply(state, id, { grooming: 26, fun: 6, affection: 4, bond: 2 }, action, now),
        message: name + ' splashes in the bubbly moon basin, then shakes off and snuggles into the warm towel.',
      }
    case 'play': {
      const toy = toyId && (toyId === STARTER_TOY || owns(state, toyId)) ? toyId : bestToy(state, id)
      const favoriteBonus = toy === favoriteItem(state, id).id && owns(state, toy)
      const bond = apply(
        state,
        id,
        { fun: favoriteBonus ? 44 : 32, energy: -4, affection: 6, bond: favoriteBonus ? 7 : 4 },
        action,
        now,
      )
      return {
        action,
        bond,
        toy,
        favoriteBonus,
        message:
          name +
          ' plays with ' +
          (itemById.get(toy)?.name ?? 'the Sanctuary ribbon toy') +
          '.' +
          (favoriteBonus ? ' It is one of their favorite things, and the bond magic flares brighter.' : ''),
      }
    }
    case 'sleep': {
      const bed = personalBed(state, id),
        care = object(object(state.sanctuary.care)[id]),
        familiar = care.preferredBed === bed.id
      const bond = apply(state, id, { energy: 48, affection: 3, bond: familiar ? 5 : 2 }, action, now)
      const saved = object(object(state.sanctuary.care)[id])
      saved.preferredBed = bed.id
      return {
        action,
        bond,
        message:
          name +
          (familiar
            ? ' settles into their familiar ' + bed.label + ' and immediately relaxes.'
            : ' chooses the ' + bed.label + ' as a favorite resting place.'),
      }
    }
    case 'affection': {
      const all = object(state.sanctuary.care),
        care = object(all[id]),
        old = legacyNeeds(state, id)
      const ready = now >= Math.max(num(care.affectionCooldownUntil) ?? 0, num(old.affectionCooldownUntil) ?? 0)
      const bond = apply(state, id, ready ? { affection: 28, bond: 4 } : { affection: 5 }, action, now)
      if (ready) {
        const saved = object(object(state.sanctuary.care)[id])
        saved.affectionCooldownUntil = now + 600000
      }
      return {
        action,
        bond,
        message: ready
          ? name + ' melts into the attention and your familiar bond brightens.'
          : name + ' leans into the affection. The bond is already glowing from your recent attention.',
      }
    }
  }
  throw Error('That Guardian-care action is not available yet.')
}

// ---- Moon Crystal Boutique ----
export function buyCareItem(state: WorkspaceState, itemId: string) {
  const item = itemById.get(itemId)
  if (!item) throw Error('That item is not available yet.')
  if (item.kind !== 'consumable' && owns(state, itemId)) throw Error(item.name + ' is already in your collection.')
  const crystals = num(state.rewards.crystals as Json) ?? 0
  if (crystals < item.cost) throw Error('You need ' + (item.cost - crystals) + ' more Moon Crystals.')
  state.rewards.crystals = crystals - item.cost
  if (item.kind === 'consumable') grantCareItem(state, itemId, item.qty ?? 1)
  else state.sanctuary.careOwned = [...careOwned(state).filter(x => x !== STARTER_TOY), itemId]
  return item
}

// ---- care for every Guardian at once (owner request, Dec 9) ----
// The same as caring for each Guardian in turn, in one save: identical amounts, each Guardian's own toy, bed and
// affection cooldown. Meals and treats go to the hungriest Guardians first until they run out; the brush is shared.
const NEED_OF: Partial<Record<CareAction, Need>> = {
  feed: 'hunger',
  treat: 'affection',
  water: 'hydration',
  groom: 'grooming',
  bathe: 'grooming',
  play: 'fun',
  sleep: 'energy',
  affection: 'affection',
}
export type CareAllResult = { action: CareAction; cared: string[]; skipped: string[]; bond: number; message: string }
export function careForAll(state: WorkspaceState, action: CareAction, now = Date.now()): CareAllResult {
  const ids = Object.keys(state.guardians)
  if (!ids.length) throw Error('You have no bonded Guardians yet.')
  const need = NEED_OF[action]
  const order = need ? [...ids].sort((a, b) => careNeeds(state, a)[need] - careNeeds(state, b)[need]) : ids
  const cared: string[] = [],
    skipped: string[] = []
  let bond = 0,
    firstError = ''
  for (const id of order) {
    try {
      bond += performCare(state, id, action, now).bond
      cared.push(id)
    } catch (e) {
      skipped.push(id)
      firstError ||= e instanceof Error ? e.message : ''
    }
  }
  if (!cared.length) throw Error(firstError || 'That care could not be given.')
  const names = (list: string[]) => list.map(id => guardianPresentation(id, object(state.guardians[id])).name)
  const verb: Record<CareAction, string> = {
    feed: 'enjoyed a Moonberry meal',
    water: 'drank from the water bowls',
    treat: 'got a Starlight Treat',
    groom: 'were brushed until they shone',
    bathe: 'splashed in the bubble basins and dried off in warm towels',
    play: 'played with their toys',
    sleep: 'curled up in their beds',
    affection: 'soaked up your affection',
  }
  const who =
    cared.length === ids.length
      ? ids.length === 1
        ? names(cared)[0]
        : 'All ' + ids.length + ' Guardians'
      : names(cared).join(', ')
  const rest = skipped.length ? ' ' + names(skipped).join(', ') + ' will have to wait: ' + firstError : ''
  return { action, cared, skipped, bond, message: who + ' ' + verb[action] + '.' + rest }
}
