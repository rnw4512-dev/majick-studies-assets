// Potion Workshop: 40 ingredients, 30 potions, brewing commits and potion effects.
// Academic evidence is never created here. Ingredients are earned through the normal independent
// answer path (recordStudyAnswer) in the Workshop UI; this module only changes vault inventory,
// Guardian bond/auras and egg moonlight within the caps below.
import { activeGuardian, focusEgg, object, noteMoonlightDay } from './sanctuary'
import type { Json, JsonObject, WorkspaceState } from './workspace'

export type Rarity = 'common' | 'enchanted' | 'rare' | 'arcane' | 'celestial'
export type Ingredient = {
  id: string
  name: string
  rarity: Rarity
  art: string
  kind: 'plant' | 'mushroom' | 'crystal' | 'reagent'
  token?: boolean
}
const A = 'assets/vault/'
const ing = (
  id: string,
  name: string,
  rarity: Rarity,
  kind: Ingredient['kind'],
  art: string,
  token = false,
): Ingredient => ({ id, name, rarity, kind, art: A + art, token })

export const INGREDIENTS: Ingredient[] = [
  // The original ten (old app ids, names and rarities; their licensed art is in assets/vault/legacy/).
  ing('moonpetal', 'Moonpetal', 'common', 'plant', 'legacy/flowers.webp', true),
  ing('star-moss', 'Star Moss', 'common', 'plant', 'legacy/shrub.webp', true),
  ing('silver-sage', 'Silver Sage', 'enchanted', 'plant', 'legacy/herbal.webp', true),
  ing('dream-lavender', 'Dream Lavender', 'enchanted', 'plant', 'legacy/flowers.webp', true),
  ing('ember-root', 'Ember Root', 'rare', 'reagent', 'legacy/ruby-crystal.webp', true),
  ing('celestial-dew', 'Celestial Dew', 'rare', 'reagent', 'legacy/sapphire-shard.webp', true),
  ing('voidberry', 'Voidberry', 'arcane', 'reagent', 'legacy/amethyst-shard.webp', true),
  ing('sunstone-dust', 'Sunstone Dust', 'arcane', 'reagent', 'legacy/crystal-yellow.webp', true),
  ing('crystal-nectar', 'Crystal Nectar', 'celestial', 'reagent', 'legacy/emerald-shard.webp', true),
  ing('aether-thread', 'Aether Thread', 'celestial', 'reagent', 'legacy/cluster-7.webp', true),
  // Thirty original SVG ingredients (assets/vault/alchemy/).
  ...(
    [
      ['moon-lily', 'Moon Lily', 'common'],
      ['silver-fern', 'Silver Fern', 'common'],
      ['frost-mint', 'Frost Mint', 'common'],
      ['whisper-willow', 'Whisper Willow', 'common'],
      ['starbloom', 'Starbloom', 'enchanted'],
      ['sun-thistle', 'Sun Thistle', 'enchanted'],
      ['twilight-rose', 'Twilight Rose', 'enchanted'],
      ['ember-vine', 'Ember Vine', 'enchanted'],
      ['dragons-tongue', "Dragon's Tongue", 'rare'],
      ['mandrake-root', 'Mandrake Root', 'rare'],
    ] as const
  ).map(([id, n, r]) => ing(id, n, r, 'plant', 'alchemy/plants/' + id + '.svg')),
  ...(
    [
      ['glowcap', 'Glowcap', 'common'],
      ['moonshroom', 'Moonshroom', 'common'],
      ['starspore-puffball', 'Starspore Puffball', 'common'],
      ['fairy-ring-toadstool', 'Fairy-Ring Toadstool', 'common'],
      ['ghost-pipe', 'Ghost Pipe', 'enchanted'],
      ['coral-fungus', 'Coral Fungus', 'enchanted'],
      ['dreamcap', 'Dreamcap', 'enchanted'],
      ['crystal-gill', 'Crystal Gill', 'rare'],
      ['ember-cap', 'Ember Cap', 'rare'],
      ['shadow-morel', 'Shadow Morel', 'rare'],
    ] as const
  ).map(([id, n, r]) => ing(id, n, r, 'mushroom', 'alchemy/mushrooms/' + id + '.svg')),
  ...(
    [
      ['rose-quartz', 'Rose Quartz', 'rare'],
      ['sunstone-chunk', 'Sunstone Chunk', 'rare'],
      ['verdant-jade', 'Verdant Jade', 'rare'],
      ['storm-sapphire', 'Storm Sapphire', 'arcane'],
      ['bloodmoon-garnet', 'Bloodmoon Garnet', 'arcane'],
      ['nightshade-amethyst', 'Nightshade Amethyst', 'arcane'],
      ['tide-pearl', 'Tide Pearl', 'arcane'],
      ['comet-fragment', 'Comet Fragment', 'arcane'],
      ['aurora-opal', 'Aurora Opal', 'celestial'],
      ['frost-diamond', 'Frost Diamond', 'celestial'],
    ] as const
  ).map(([id, n, r]) => ing(id, n, r, 'crystal', 'alchemy/crystals/' + id + '.svg')),
]
export const ingredientById = new Map(INGREDIENTS.map(i => [i.id, i]))

export type Category = 'classic' | 'aura' | 'care' | 'egg' | 'luck' | 'helper' | 'celestial'
export type Potion = {
  id: string
  name: string
  category: Category
  cost: Record<string, number>
  bottle: string
  color: string
  legacyBottle?: string
  effect: string
  active: boolean
  later?: string
}
const later = {
  game: 'Activates in the Game Realm in an upcoming update.',
  sanctuary: 'Activates in the Sanctuary in an upcoming update.',
}
const P = (
  id: string,
  name: string,
  category: Category,
  cost: Record<string, number>,
  bottle: string,
  color: string,
  effect: string,
  active = true,
  note?: string,
  legacyBottle?: string,
): Potion => ({ id, name, category, cost, bottle, color, effect, active, later: note, legacyBottle })

export const POTIONS: Potion[] = [
  P(
    'clarity-potion',
    'Clarity Potion',
    'classic',
    { moonpetal: 2, 'silver-sage': 1 },
    'round-flask',
    '#b98cff',
    'Game Realm: highlights the key clue for one question. That answer counts as assisted.',
    false,
    later.game,
    'legacy/potion-purple.webp',
  ),
  P(
    'recall-draught',
    'Recall Draught',
    'classic',
    { 'star-moss': 2, 'dream-lavender': 1 },
    'round-flask',
    '#7fe3e6',
    'Brings back one question you answered correctly before as a retrieval check (+4 practice XP once).',
    false,
    later.game,
    'legacy/potion-aqua.webp',
  ),
  P(
    'moonfocus-elixir',
    'Moonfocus Elixir',
    'classic',
    { moonpetal: 1, 'celestial-dew': 1 },
    'round-flask',
    '#ff7a8a',
    'Your next 5 first-time correct independent answers give your active Guardian +1 extra bond.',
    true,
    undefined,
    'legacy/potion-red.webp',
  ),
  P(
    'crystal-sight-potion',
    'Crystal Sight Potion',
    'classic',
    { 'silver-sage': 1, 'crystal-nectar': 1 },
    'round-flask',
    '#7fd99a',
    'Game Realm: removes one wrong option and explains why. That answer counts as assisted.',
    false,
    later.game,
    'legacy/potion-green.webp',
  ),
  P(
    'starlight-tonic',
    'Starlight Tonic',
    'classic',
    { 'star-moss': 2, 'sunstone-dust': 1 },
    'round-flask',
    '#ffb36b',
    'Your next 3 first-time correct independent answers give your incubating egg +1 extra moonlight.',
    true,
    undefined,
    'legacy/potion-orange.webp',
  ),
  P(
    'shimmer-draught',
    'Shimmer Draught',
    'aura',
    { 'moon-lily': 1, 'dream-lavender': 1 },
    'crescent-flask',
    '#c9a8ff',
    'Lavender shimmer aura on a Guardian for 24 hours.',
  ),
  P(
    'rosequartz-draught',
    'Rosequartz Draught',
    'aura',
    { 'rose-quartz': 1, 'twilight-rose': 1 },
    'heart-bottle',
    '#ff9ec7',
    'Rose aura on a Guardian for 24 hours.',
  ),
  P(
    'frostfire-philter',
    'Frostfire Philter',
    'aura',
    { 'frost-mint': 1, 'ember-cap': 1 },
    'twisted-vial',
    '#8fe3ff',
    'Frost-blue aura with ember sparks for 24 hours.',
  ),
  P(
    'starfall-elixir',
    'Starfall Elixir',
    'aura',
    { starbloom: 1, 'comet-fragment': 1 },
    'star-bottle',
    '#ffd36b',
    'Falling-stars golden aura for 24 hours.',
  ),
  P(
    'aurora-veil',
    'Aurora Veil',
    'aura',
    { 'aurora-opal': 1, 'whisper-willow': 1 },
    'orb-flask',
    '#9ff2d0',
    'Shifting aurora aura for 24 hours.',
  ),
  P(
    'tidal-glow',
    'Tidal Glow',
    'aura',
    { 'tide-pearl': 1, 'silver-fern': 1 },
    'teardrop-bottle',
    '#5fd6d0',
    'Sea-teal aura for 24 hours.',
  ),
  P(
    'emberheart-aura',
    'Emberheart Aura',
    'aura',
    { 'dragons-tongue': 1, 'sunstone-chunk': 1 },
    'round-flask',
    '#ff9a3d',
    'Warm ember aura for 24 hours.',
  ),
  P(
    'shadowveil',
    'Shadowveil',
    'aura',
    { 'shadow-morel': 1, 'nightshade-amethyst': 1, voidberry: 1 },
    'crystal-decanter',
    '#7a4fd0',
    'Violet smoke aura for 24 hours.',
  ),
  P(
    'fairy-sparkle',
    'Fairy Sparkle',
    'aura',
    { 'fairy-ring-toadstool': 1, dreamcap: 1 },
    'triple-bulb',
    '#ffb3e6',
    'Pink fairy-sparkle aura for 24 hours.',
  ),
  P(
    'ghostlight',
    'Ghostlight',
    'aura',
    { 'ghost-pipe': 1, moonshroom: 1 },
    'tall-vial',
    '#eef3ff',
    'Pale wisp aura for 24 hours.',
  ),
  P(
    'hearthroot-tonic',
    'Hearthroot Tonic',
    'care',
    { 'mandrake-root': 1, 'silver-sage': 1, glowcap: 1 },
    'apothecary-bottle',
    '#7fd38a',
    '+5 bond to a Guardian (once per Guardian per day).',
  ),
  P(
    'guardians-feast',
    "Guardians' Feast",
    'care',
    { 'starspore-puffball': 1, 'verdant-jade': 1, 'crystal-nectar': 1 },
    'gourd-flask',
    '#f2c76b',
    '+3 bond to every Guardian (once per day).',
  ),
  P(
    'affection-philter',
    'Affection Philter',
    'care',
    { 'twilight-rose': 1, 'moon-lily': 1 },
    'heart-bottle',
    '#ff6f9a',
    'Your next "Give affection" today gives double bond.',
    false,
    later.sanctuary,
  ),
  P(
    'moonmilk-elixir',
    'Moonmilk Elixir',
    'egg',
    { moonpetal: 2, 'frost-diamond': 1 },
    'round-flask',
    '#f4f1ff',
    '+3 moonlight to your focused egg (once per day, never past its goal).',
  ),
  P(
    'nest-warmth',
    'Nest Warmth',
    'egg',
    { 'ember-vine': 1, 'coral-fungus': 1 },
    'erlenmeyer-flask',
    '#ffb07a',
    'Your next 3 first-time correct independent answers give +1 extra moonlight.',
  ),
  P(
    'wishclover-brew',
    'Wishclover Brew',
    'luck',
    { starbloom: 1, 'coral-fungus': 1, 'sunstone-dust': 1 },
    'hourglass-bottle',
    '#7fdc6b',
    'Next treasure chest: arcane and celestial odds doubled.',
    true,
  ),
  P(
    'mending-draught',
    'Mending Draught',
    'luck',
    { 'frost-mint': 1, 'crystal-gill': 1 },
    'wax-ampoule',
    '#c45cff',
    'Your next 3 mistake-repair crystals give +1 extra.',
    true,
  ),
  P(
    'fortune-philter',
    'Fortune Philter',
    'luck',
    { 'sun-thistle': 1, 'sunstone-chunk': 1 },
    'round-flask',
    '#ffe066',
    'Your next daily study bonus is doubled.',
    true,
  ),
  P(
    'hourglass-tonic',
    'Hourglass Tonic',
    'helper',
    { 'ember-vine': 1, 'storm-sapphire': 1 },
    'hourglass-bottle',
    '#e8c27a',
    'Next Guardian Gauntlet run starts with +1 Focus heart (visual only).',
    false,
    later.game,
  ),
  P(
    'echo-draught',
    'Echo Draught',
    'helper',
    { 'whisper-willow': 1, 'crystal-gill': 1 },
    'tall-vial',
    '#a8d8ff',
    'Shows the key clue of your next Mending question (assisted).',
    false,
    later.game,
  ),
  P(
    'warding-elixir',
    'Warding Elixir',
    'helper',
    { 'bloodmoon-garnet': 1, 'mandrake-root': 1 },
    'crystal-decanter',
    '#d8384f',
    'In your next Gauntlet run, the first miss costs no Focus heart (visual only).',
    false,
    later.game,
  ),
  P(
    'swiftwing-brew',
    'Swiftwing Brew',
    'helper',
    { 'silver-fern': 1, 'comet-fragment': 1 },
    'twisted-vial',
    '#bfe8ff',
    'Memory Constellation: shows all star positions for 3 seconds once.',
    false,
    later.game,
  ),
  P(
    'truthseer-tincture',
    'Truthseer Tincture',
    'helper',
    { 'verdant-jade': 1, 'storm-sapphire': 1 },
    'apothecary-bottle',
    '#58c99a',
    'Scholar Investigation: highlights one relevant clue (assisted).',
    false,
    later.game,
  ),
  P(
    'celestial-ambrosia',
    'Celestial Ambrosia',
    'celestial',
    { 'aether-thread': 1, 'frost-diamond': 1, 'aurora-opal': 1, 'moon-lily': 1 },
    'orb-flask',
    '#fff0b3',
    'Golden halo aura for 7 days and +5 bond to a Guardian (shares the Hearthroot daily limit).',
  ),
  P(
    'phoenix-draught',
    'Phoenix Draught',
    'celestial',
    { 'dragons-tongue': 1, 'ember-root': 1, 'bloodmoon-garnet': 1 },
    'star-bottle',
    '#ff5a2a',
    'Flame-wing aura for 24 hours.',
  ),
]
export const potionById = new Map(POTIONS.map(p => [p.id, p]))
export const CATEGORY_LABELS: Record<Category, string> = {
  classic: 'Classic recipes',
  aura: 'Auras',
  care: 'Guardian care',
  egg: 'Egg tonics',
  luck: 'Luck',
  helper: 'Game helpers',
  celestial: 'Celestial',
}

// The old app's one-time brewing kit plus a few new ingredients so a looks potion can be brewed at once.
export const STARTER_KIT: Record<string, number> = {
  moonpetal: 6,
  'silver-sage': 4,
  'star-moss': 6,
  'dream-lavender': 3,
  'celestial-dew': 2,
  'crystal-nectar': 1,
  'sunstone-dust': 1,
  'moon-lily': 2,
  'frost-mint': 2,
  glowcap: 2,
  moonshroom: 2,
}

export type Vault = {
  schemaVersion: 1
  ingredients: Record<string, number>
  potions: Record<string, number>
  effects: {
    auras: Record<string, { potion: string; color: string; until: number }>
    timers: Record<string, number>
    caps: Record<string, string>
  }
  ledger: { at: string; kind: string; id: string; amount: number }[]
}

const count = (v: Json | undefined) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0)
export function vault(state: WorkspaceState): Vault {
  const raw = object(state.inventory.vaultV1)
  const effects = object(raw.effects)
  const v = raw as unknown as Vault
  v.schemaVersion = 1
  v.ingredients = object(raw.ingredients) as unknown as Record<string, number>
  v.potions = object(raw.potions) as unknown as Record<string, number>
  v.effects = {
    ...(effects as object),
    auras: object(effects.auras) as never,
    timers: object(effects.timers) as never,
    caps: object(effects.caps) as never,
  } as Vault['effects']
  v.ledger = Array.isArray(raw.ledger) ? (raw.ledger as unknown as Vault['ledger']) : []
  state.inventory.vaultV1 = v as unknown as JsonObject
  return v
}
// Read-only view for rendering: never writes to state.
export function readVault(state: WorkspaceState): Pick<Vault, 'ingredients' | 'potions'> {
  const raw = object(state.inventory.vaultV1)
  return {
    ingredients: object(raw.ingredients) as unknown as Record<string, number>,
    potions: object(raw.potions) as unknown as Record<string, number>,
  }
}
export const have = (v: Pick<Vault, 'ingredients'>, id: string) => count(v.ingredients[id] as Json)
export const potionCount = (v: Pick<Vault, 'potions'>, id: string) => count(v.potions[id] as Json)
function log(v: Vault, kind: string, id: string, amount: number) {
  v.ledger.push({ at: new Date().toISOString(), kind, id, amount })
  if (v.ledger.length > 200) v.ledger.splice(0, v.ledger.length - 200)
}
export const localDay = (now: number) => {
  const d = new Date(now)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function claimStarterKit(state: WorkspaceState) {
  const receipt = 'vault:alchemy-kit:v1'
  if (state.rewards.receipts[receipt]) return false
  const v = vault(state)
  for (const [id, n] of Object.entries(STARTER_KIT)) v.ingredients[id] = have(v, id) + n
  state.rewards.receipts[receipt] = true
  log(v, 'kit', 'starter', 1)
  return true
}
export function missing(state: WorkspaceState, potion: Potion) {
  const v = readVault(state)
  return Object.entries(potion.cost).flatMap(([id, n]) =>
    Array.from({ length: Math.max(0, n - have(v, id)) }, () => id),
  )
}
// Called inside the same transaction that records a CORRECT independent answer in the Workshop.
export function gatherIngredient(state: WorkspaceState, id: string, questionId: string, opId: string) {
  if (!ingredientById.has(id)) throw Error('Unknown ingredient')
  const receipt = 'vault:op:' + opId
  if (state.rewards.receipts[receipt]) return false
  const v = vault(state)
  v.ingredients[id] = have(v, id) + 1
  state.rewards.receipts[receipt] = true
  log(v, 'gather:' + questionId, id, 1)
  return true
}
// One atomic commit at the bottle step: consume every ingredient and add the potion, or change nothing.
export function brewPotion(state: WorkspaceState, potionId: string, opId: string) {
  const potion = potionById.get(potionId)
  if (!potion) throw Error('Unknown potion')
  const receipt = 'vault:op:' + opId
  if (state.rewards.receipts[receipt]) return false
  const v = vault(state)
  for (const [id, n] of Object.entries(potion.cost)) if (have(v, id) < n) throw Error('Missing ingredients')
  for (const [id, n] of Object.entries(potion.cost)) v.ingredients[id] = have(v, id) - n
  v.potions[potionId] = potionCount(v, potionId) + 1
  state.rewards.receipts[receipt] = true
  log(v, 'brew', potionId, 1)
  return true
}

const AURA_MS = 24 * 3600 * 1000
export const LUCK: Record<string, 'wishclover' | 'mending' | 'fortune'> = {
  'wishclover-brew': 'wishclover',
  'mending-draught': 'mending',
  'fortune-philter': 'fortune',
}
// Spend one charge of a luck potion. Used by the Magic Vault (treasury.ts) inside the same save transaction.
export function spendLuck(state: WorkspaceState, key: 'wishclover' | 'mending' | 'fortune') {
  const raw = object(object(object(state.inventory.vaultV1).effects).timers)
  if (count(raw[key]) < 1) return false
  const v = vault(state)
  v.effects.timers[key] = count(v.effects.timers[key]) - 1
  return true
}
export const luckLeft = (state: WorkspaceState, key: 'wishclover' | 'mending' | 'fortune') =>
  count(object(object(object(state.inventory.vaultV1).effects).timers)[key])
export function activeAura(state: WorkspaceState, guardianId: string, now: number) {
  const a = object(object(object(state.inventory.vaultV1).effects).auras)[guardianId]
  const aura = object(a)
  if (typeof aura.until !== 'number' || aura.until <= now) return undefined
  const potion = potionById.get(String(aura.potion))
  if (!potion) return undefined
  return {
    potion: potion.id,
    color: /^#[0-9a-f]{6}$/i.test(String(aura.color)) ? String(aura.color) : potion.color,
    until: aura.until,
  }
}
function addBond(state: WorkspaceState, id: string, n: number) {
  const p = object(state.guardians[id])
  p.bond = count(p.bond) + n
}
function capped(v: Vault, key: string, now: number) {
  return v.effects.caps[key] === localDay(now)
}

export type UseResult = { ok: boolean; message: string }
// Use one potion. guardianId is required for auras and single-Guardian care.
export function usePotion(
  state: WorkspaceState,
  potionId: string,
  guardianId: string | undefined,
  now: number,
  opId: string,
): UseResult {
  const potion = potionById.get(potionId)
  if (!potion) throw Error('Unknown potion')
  if (!potion.active) return { ok: false, message: potion.later ?? 'Not available yet.' }
  const receipt = 'vault:op:' + opId
  if (state.rewards.receipts[receipt]) return { ok: false, message: 'Already used.' }
  const v = vault(state)
  if (potionCount(v, potionId) < 1) return { ok: false, message: 'You have none of this potion.' }
  const gid = guardianId && Object.hasOwn(state.guardians, guardianId) ? guardianId : activeGuardian(state)
  const needsGuardian = potion.category === 'aura' || potion.category === 'celestial' || potionId === 'hearthroot-tonic'
  if (needsGuardian && !gid) return { ok: false, message: 'Hatch or choose a Guardian first.' }
  let message = ''
  switch (potionId) {
    case 'wishclover-brew':
    case 'mending-draught':
    case 'fortune-philter': {
      const key = LUCK[potionId]
      if (count(v.effects.timers[key]) > 0)
        return { ok: false, message: 'This luck is already active. Use it up first.' }
      v.effects.timers[key] = key === 'mending' ? 3 : 1
      message =
        key === 'wishclover'
          ? 'Your next treasure chest has doubled arcane and celestial odds.'
          : key === 'mending'
            ? 'Your next 3 mistake-repair crystals give +1 extra.'
            : 'Your next daily study bonus is doubled.'
      break
    }
    case 'moonfocus-elixir':
      v.effects.timers.moonfocus = count(v.effects.timers.moonfocus) + 5
      message = 'Moonfocus is active for your next 5 first-time correct answers.'
      break
    case 'starlight-tonic':
      v.effects.timers.starlight = count(v.effects.timers.starlight) + 3
      message = 'Starlight is active for your next 3 first-time correct answers.'
      break
    case 'nest-warmth':
      v.effects.timers.nest = count(v.effects.timers.nest) + 3
      message = 'Nest Warmth is active for your next 3 first-time correct answers.'
      break
    case 'hearthroot-tonic': {
      if (capped(v, 'bond:' + gid, now)) return { ok: false, message: 'This Guardian already had a bond tonic today.' }
      v.effects.caps['bond:' + gid] = localDay(now)
      addBond(state, gid!, 5)
      message = '+5 bond.'
      break
    }
    case 'guardians-feast': {
      if (capped(v, 'feast', now)) return { ok: false, message: 'The feast was already served today.' }
      if (!Object.keys(state.guardians).length) return { ok: false, message: 'Hatch a Guardian first.' }
      v.effects.caps.feast = localDay(now)
      for (const id of Object.keys(state.guardians)) addBond(state, id, 3)
      message = '+3 bond to every Guardian.'
      break
    }
    case 'moonmilk-elixir': {
      const id = focusEgg(state)
      if (!id) return { ok: false, message: 'You have no egg in the incubator.' }
      if (capped(v, 'moonmilk', now)) return { ok: false, message: 'Moonmilk was already used today.' }
      const e = object(state.eggs[id]),
        goal = count(e.goal),
        before = count(e.progress)
      if (goal <= before) return { ok: false, message: 'This egg is already full of moonlight.' }
      v.effects.caps.moonmilk = localDay(now)
      e.progress = Math.min(goal, before + 3)
      noteMoonlightDay(e, now)
      message = '+' + (count(e.progress) - before) + ' moonlight.'
      break
    }
    case 'celestial-ambrosia': {
      if (capped(v, 'bond:' + gid, now)) return { ok: false, message: 'This Guardian already had a bond tonic today.' }
      v.effects.caps['bond:' + gid] = localDay(now)
      addBond(state, gid!, 5)
      v.effects.auras[gid!] = { potion: potionId, color: potion.color, until: now + 7 * AURA_MS }
      message = 'Golden halo for 7 days and +5 bond.'
      break
    }
    default:
      if (potion.category === 'aura' || potion.category === 'celestial') {
        v.effects.auras[gid!] = { potion: potionId, color: potion.color, until: now + AURA_MS }
        message = potion.name + ' aura for 24 hours.'
        break
      }
      return { ok: false, message: potion.later ?? 'Not available yet.' }
  }
  v.potions[potionId] = potionCount(v, potionId) - 1
  state.rewards.receipts[receipt] = true
  log(v, 'use', potionId, 1)
  return { ok: true, message }
}

// Called from recordStudyAnswer, right after growFromStudy, on a first-time correct independent answer.
export function applyGrowthPotions(state: WorkspaceState, messages: string[]) {
  const raw = object(state.inventory.vaultV1)
  if (!Object.keys(raw).length) return
  const v = vault(state),
    t = v.effects.timers
  if (count(t.moonfocus) > 0) {
    const id = activeGuardian(state)
    if (id) {
      addBond(state, id, 1)
      t.moonfocus = count(t.moonfocus) - 1
      messages.push('Moonfocus +1 bond')
    }
  }
  for (const key of ['starlight', 'nest'] as const) {
    if (count(t[key]) < 1) continue
    const id = focusEgg(state)
    if (!id) continue
    const e = object(state.eggs[id]),
      goal = count(e.goal),
      before = count(e.progress)
    if (goal > before) {
      e.progress = before + 1
      noteMoonlightDay(e)
      t[key] = count(t[key]) - 1
      messages.push((key === 'nest' ? 'Nest Warmth' : 'Starlight') + ' +1 moonlight')
    }
  }
}
