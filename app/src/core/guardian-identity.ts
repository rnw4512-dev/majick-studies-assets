// Port of the frozen current-site/guardian-registry.js. Art is never modified.
import type { Json, JsonObject, WorkspaceState } from './workspace'
const GUARDIANS = {
  luna: {
    type: 'luna',
    canon: 'velora',
    name: 'Velora',
    species: 'Moon Cat',
    role: 'Focus Keeper',
    personality: 'calm, observant, affectionate',
    accent: '#b79ad9',
    icon: '☾',
    favoriteItem: 'velvet-moon-cushion',
    favoriteLabel: 'Velvet Moon Cushion',
    hasProtectedMotion: true,
  },
  ember: {
    type: 'ember',
    canon: 'cascade',
    name: 'Cascade',
    species: 'Pocket Dragon',
    role: 'Persistence Keeper',
    personality: 'bold, playful, stubbornly loyal',
    accent: '#e78c72',
    icon: '◇',
    favoriteItem: 'rune-puzzle',
    favoriteLabel: 'Rune Puzzle',
    hasProtectedMotion: true,
  },
  nova: {
    type: 'nova',
    canon: 'solstice',
    name: 'Solstice',
    species: 'Star Fox',
    role: 'Discovery Keeper',
    personality: 'curious, quick, adventurous',
    accent: '#6fc7df',
    icon: '✦',
    favoriteItem: 'comet-ball',
    favoriteLabel: 'Comet Ball',
    hasProtectedMotion: true,
  },
  mallow: {
    type: 'mallow',
    canon: 'aurelia',
    name: 'Aurelia',
    species: 'Winged Bunny',
    role: 'Comfort Keeper',
    personality: 'gentle, social, nurturing',
    accent: '#e7a9c9',
    icon: '♡',
    favoriteItem: 'moonflower-plush',
    favoriteLabel: 'Moonflower Plush',
    hasProtectedMotion: true,
  },
  vesper: {
    type: 'vesper',
    canon: 'vesper',
    name: 'Vesper',
    species: 'Starlight Owl',
    role: 'Insight Keeper',
    personality: 'thoughtful, watchful, quietly magical',
    accent: '#8e70d6',
    icon: '✧',
    favoriteItem: 'celestial-feather-wand',
    favoriteLabel: 'Celestial Feather Wand',
    hasProtectedMotion: false,
  },
  briar: {
    type: 'briar',
    canon: 'briar',
    name: 'Briar',
    species: 'Moonlit Fawn',
    role: 'Curiosity Keeper',
    personality: 'gentle, inquisitive, woodland-brave',
    accent: '#86b88d',
    icon: '❀',
    favoriteItem: 'moonvine-plush',
    favoriteLabel: 'Moonvine Plush',
    hasProtectedMotion: false,
  },
  zephyr: {
    type: 'zephyr',
    canon: 'zephyr',
    name: 'Zephyr',
    species: 'Cloud Ferret',
    role: 'Momentum Keeper',
    personality: 'energetic, mischievous, encouraging',
    accent: '#9fb7ee',
    icon: '🔔',
    favoriteItem: 'ribbon-comet',
    favoriteLabel: 'Ribbon Comet Toy',
    hasProtectedMotion: false,
  },
  prism: {
    type: 'prism',
    canon: 'prism',
    name: 'Prism',
    species: 'Crystal Axolotl',
    role: 'Imagination Keeper',
    personality: 'dreamy, inventive, fascinated by light',
    accent: '#8fd8d4',
    icon: '◇',
    favoriteItem: 'crystal-bubble-orb',
    favoriteLabel: 'Crystal Bubble Orb',
    hasProtectedMotion: false,
  },
  rook: {
    type: 'rook',
    canon: 'rook',
    name: 'Rook',
    species: 'Twilight Raven',
    role: 'Strategy Keeper',
    personality: 'clever, deliberate, slightly dramatic',
    accent: '#52668f',
    icon: '🪶',
    favoriteItem: 'strategy-rune-tokens',
    favoriteLabel: 'Strategy Rune Tokens',
    hasProtectedMotion: false,
  },
  solara: {
    type: 'solara',
    canon: 'solara',
    name: 'Solara',
    species: 'Sunrise Hedgehog',
    role: 'Courage Keeper',
    personality: 'warm, fearless, optimistic',
    accent: '#efa06f',
    icon: '☀',
    favoriteItem: 'sunburst-ball',
    favoriteLabel: 'Sunburst Ball',
    hasProtectedMotion: false,
  },
}

const VARIANTS = {
  luna: {
    names: [
      'Velora',
      'Nyelle',
      'Selene',
      'Elowen',
      'Mira',
      'Luneth',
      'Virelle',
      'Mothlune',
      'Nivara',
      'Silveth',
      'Purlune',
      'Mistelle',
    ],
    accents: ['#b79ad9', '#8eb7e8', '#d59ed8', '#9fcbb8', '#cab0ef'],
    personalities: [
      'calm, observant, affectionate',
      'mischievous, curious, cuddly',
      'quiet, dreamy, deeply loyal',
      'gentle, clever, routine-loving',
      'boldly affectionate, playful, moon-chasing',
    ],
  },
  ember: {
    names: [
      'Cascade',
      'Cinder',
      'Pyra',
      'Saffron',
      'Brim',
      'Emberlyn',
      'Flintara',
      'Ashwick',
      'Glowscale',
      'Cindrel',
      'Vulkiri',
      'Sparkwell',
    ],
    accents: ['#e78c72', '#d96d62', '#f0a85f', '#c86f8d', '#d4a45a'],
    personalities: [
      'bold, playful, stubbornly loyal',
      'fiery, competitive, secretly soft',
      'fearless, excitable, praise-loving',
      'clever, dramatic, puzzle-obsessed',
      'steady, protective, determined',
    ],
  },
  nova: {
    names: [
      'Solstice',
      'Astra',
      'Comet',
      'Lyric',
      'Novae',
      'Asterin',
      'Starwhisk',
      'Celestrel',
      'Veylune',
      'Noxelle',
      'Orbitail',
      'Astrivyn',
    ],
    accents: ['#6fc7df', '#7fa6eb', '#8bd5c1', '#b79ce8', '#69b9d9'],
    personalities: [
      'curious, quick, adventurous',
      'bright, social, discovery-driven',
      'restless, playful, fast-thinking',
      'gentle, imaginative, pattern-loving',
      'independent, alert, stargazing',
    ],
  },
  mallow: {
    names: [
      'Aurelia',
      'Pippa',
      'Lumi',
      'Clover',
      'Fable',
      'Petalyn',
      'Fluffern',
      'Meadowisp',
      'Tanselle',
      'Honeytuft',
      'Bunlisse',
      'Dewberry',
    ],
    accents: ['#e7a9c9', '#f0b5d8', '#d6b5ec', '#a9cfb7', '#e5c08d'],
    personalities: [
      'gentle, social, nurturing',
      'bouncy, affectionate, attention-loving',
      'soft-spoken, dreamy, comforting',
      'cheerful, curious, garden-loving',
      'shy, sweet, unexpectedly brave',
    ],
  },
  vesper: {
    names: [
      'Vesper',
      'Noctis',
      'Orla',
      'Miri',
      'Echo',
      'Hushwing',
      'Quillmere',
      'Orrivyn',
      'Duskelle',
      'Wispfeather',
      'Nivowl',
      'Sageglint',
    ],
    accents: ['#8e70d6', '#6654ad', '#a67ad8', '#7f8bd8', '#9c6fb8'],
    personalities: [
      'thoughtful, watchful, quietly magical',
      'serious, patient, night-loving',
      'curious, scholarly, talkative',
      'gentle, perceptive, easily fascinated',
      'mysterious, playful, sound-attentive',
    ],
  },
  briar: {
    names: [
      'Briar',
      'Fern',
      'Thistle',
      'Willow',
      'Moss',
      'Mosselle',
      'Fawneth',
      'Dewbriar',
      'Sylvane',
      'Brackenly',
      'Leafmere',
      'Spriglet',
    ],
    accents: ['#86b88d', '#6ea47a', '#b19b72', '#83b6a4', '#73986f'],
    personalities: [
      'gentle, inquisitive, woodland-brave',
      'shy, observant, plant-loving',
      'bold, stubborn, protective',
      'calm, social, comfort-seeking',
      'quiet, silly, snack-motivated',
    ],
  },
  zephyr: {
    names: [
      'Zephyr',
      'Gale',
      'Nimbus',
      'Skye',
      'Whirl',
      'Cloudwick',
      'Breezelle',
      'Flickwind',
      'Cirrel',
      'Driftwhisk',
      'Gustling',
      'Mistwhirl',
    ],
    accents: ['#9fb7ee', '#85b6d9', '#b6a8ed', '#83c7d5', '#c0a7de'],
    personalities: [
      'energetic, mischievous, encouraging',
      'fast, fearless, game-loving',
      'fluffy, dramatic, nap-then-sprint',
      'bright, social, always exploring',
      'chaotic, affectionate, toy-obsessed',
    ],
  },
  prism: {
    names: [
      'Prism',
      'Opal',
      'Glimmer',
      'Luma',
      'Iris',
      'Crystelle',
      'Glintfin',
      'Ripplegem',
      'Aquavelle',
      'Facetyn',
      'Pearlume',
      'Shimmergill',
    ],
    accents: ['#8fd8d4', '#b6a5e7', '#86c7e2', '#e1a6cf', '#92d0b2'],
    personalities: [
      'dreamy, inventive, fascinated by light',
      'gentle, curious, treasure-loving',
      'bubbly, social, easily delighted',
      'quiet, artistic, reflection-loving',
      'playful, observant, color-obsessed',
    ],
  },
  rook: {
    names: [
      'Rook',
      'Corvin',
      'Quill',
      'Onyx',
      'Sable',
      'Duskrill',
      'Inkwing',
      'Ravelle',
      'Nightquill',
      'Shadeplume',
      'Obscurin',
      'Velvetalon',
    ],
    accents: ['#52668f', '#4f5878', '#6f5f92', '#44506e', '#745c7d'],
    personalities: [
      'clever, deliberate, slightly dramatic',
      'serious, loyal, tactical',
      'chatty, analytical, object-curious',
      'quiet, intense, lookout-loving',
      'wry, independent, secretly affectionate',
    ],
  },
  solara: {
    names: [
      'Solara',
      'Dawn',
      'Marigold',
      'Ray',
      'Sola',
      'Sunwick',
      'Goldprickle',
      'Aurivelle',
      'Honeyspine',
      'Dayglint',
      'Flarebud',
      'Dawntuft',
    ],
    accents: ['#efa06f', '#efb27e', '#e7a66c', '#f1c06b', '#e98c72'],
    personalities: [
      'warm, fearless, optimistic',
      'bright, gentle, morning-loving',
      'social, bold, flower-loving',
      'energetic, encouraging, fearless',
      'cozy, brave, affection-seeking',
    ],
  },
}

type Species = keyof typeof GUARDIANS
const clean = (v: unknown) =>
  String(v ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
const asObject = (v: Json | undefined): JsonObject => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const types = new Map<string, Species>()
for (const [type, g] of Object.entries(GUARDIANS))
  for (const v of [type, g.canon, g.species]) types.set(clean(v), type as Species)
export function resolveGuardianType(p: JsonObject): Species | undefined {
  for (const v of [p.canonicalType, p.guardianType, p.speciesType, p.canon, p.slug, p.type, p.species, p.name]) {
    const hit = types.get(clean(v))
    if (hit) return hit
  }
}
export function guardianSeed(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const str = (v: Json | undefined) => (typeof v === 'string' ? v.trim() : '')
const nameKey = (v: unknown) =>
  String(v ?? '')
    .trim()
    .toLowerCase()
const display = (id: string, p: JsonObject) =>
  str(p.displayName) || str(p.individualName) || str(p.customName) || str(p.name) || id
const cleanHue = (n: number) => ((n % 360) + 360) % 360
export function hueDistance(a: number, b: number) {
  const d = Math.abs(cleanHue(a) - cleanHue(b))
  return Math.min(d, 360 - d)
}
export function chooseHue(used: number[], seed: number) {
  const offset = (seed % 21) - 10
  const slots = [0, 72, 144, 216, 288]
  if (!used.length) return 0
  const candidates = [...slots.map(n => cleanHue(n + offset)), ...slots, ...Array.from({ length: 360 }, (_, i) => i)]
  return (
    candidates.find(n => used.every(h => hueDistance(n, h) >= 40)) ??
    candidates.reduce(
      (best, n) =>
        Math.min(...used.map(h => hueDistance(n, h))) > Math.min(...used.map(h => hueDistance(best, h))) ? n : best,
      0,
    )
  )
}
function custom(p: JsonObject, type: Species) {
  const explicit = str(p.individualName) || str(p.customName)
  if (explicit) return explicit
  const g = GUARDIANS[type],
    name = str(p.name)
  return name && ![type, g.name, g.canon, g.species].map(clean).includes(clean(name)) ? name : ''
}
function roman(n: number) {
  if (n > 3999) return String(n)
  let s = ''
  for (const [value, c] of [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ] as const)
    while (n >= value) {
      s += c
      n -= value
    }
  return s
}
function orderedGuardians(state: WorkspaceState) {
  const entries = Object.entries(state.guardians).map(([id, raw]) => ({ id, p: asObject(raw) }))
  const legacy = asObject(asObject(asObject(state.extensions.legacyImportV1).fields).legacy)
  const order = Array.isArray(legacy.pets) ? [...new Set(legacy.pets.map(p => str(asObject(p).id)))] : []
  const byId = new Map(entries.map(e => [e.id, e]))
  return [
    ...order.map(id => byId.get(id)).filter((e): e is (typeof entries)[number] => !!e),
    ...entries.filter(e => !order.includes(e.id)),
  ]
}
function unusedName(type: Species, used: Set<string>, start = 0) {
  const names = VARIANTS[type].names
  // Search the entire unsuffixed pool before considering any numerals, even with gaps in variant indices.
  const first = start % names.length
  for (let i = 0; i < names.length; i++) {
    const candidate = names[(first + i) % names.length]
    if (!used.has(nameKey(candidate))) return candidate
  }
  for (let n = 0; ; n++) {
    const candidate = names[n % names.length] + ' ' + roman(2 + Math.floor(n / names.length))
    if (!used.has(nameKey(candidate))) return candidate
  }
}
function uniqueCustom(name: string, used: Set<string>) {
  for (let n = 2; ; n++) {
    const candidate = name + ' ' + roman(n)
    if (!used.has(nameKey(candidate))) return candidate
  }
}
export function dedupeGuardianNames(state: WorkspaceState): boolean {
  const ordered = orderedGuardians(state),
    reserved = new Set(ordered.map(({ id, p }) => nameKey(display(id, p)))),
    seen = new Set<string>()
  let changed = false
  for (const { id, p } of ordered) {
    const name = display(id, p),
      key = nameKey(name),
      type = resolveGuardianType(p)
    if (seen.has(key)) {
      const explicit = str(p.individualName) || str(p.customName)
      const next = explicit || !type ? uniqueCustom(name, reserved) : unusedName(type, reserved)
      p.displayName = next
      if (explicit) {
        p.customName = next
        if (str(p.individualName)) p.individualName = next
      }
      reserved.add(nameKey(next))
      seen.add(nameKey(next))
      changed = true
    } else seen.add(key)
  }
  return changed
}
export function normalizeGuardianIdentities(state: WorkspaceState): boolean {
  const ordered = orderedGuardians(state),
    usedNames = new Set<string>(),
    usedVariants = new Set<string>(),
    hues = new Map<Species, number[]>()
  for (const { id, p } of ordered) {
    const t = resolveGuardianType(p)
    const name = str(p.displayName) || (t ? custom(p, t) : display(id, p))
    if (name) usedNames.add(nameKey(name))
    if (!t) continue
    if (str(p.variantKey)) usedVariants.add(str(p.variantKey))
    if (typeof p.hue === 'number') hues.set(t, [...(hues.get(t) ?? []), p.hue])
  }
  let changed = false
  const counts = new Map<Species, number>()
  for (const { id, p } of ordered) {
    const type = resolveGuardianType(p)
    if (!type) continue
    const position = counts.get(type) ?? 0
    counts.set(type, position + 1)
    const v = VARIANTS[type],
      seed = guardianSeed(id)
    let index =
      typeof p.variantIndex === 'number' && Number.isInteger(p.variantIndex) && p.variantIndex >= 0
        ? p.variantIndex
        : position
    if (!str(p.variantKey)) while (usedVariants.has(type + ':' + index)) index++
    const name = str(p.displayName) || custom(p, type) || unusedName(type, usedNames, index)
    const key = str(p.variantKey) || type + ':' + index
    const hue = typeof p.hue === 'number' ? p.hue : chooseHue(hues.get(type) ?? [], seed)
    const fields: JsonObject = {
      displayName: name,
      canonicalType: type,
      variantKey: key,
      variantIndex: index,
      hue,
      accent: str(p.color) || v.accents[index % 5],
      personality: v.personalities[index % 5],
      individualitySeed: seed,
    }
    for (const [k, value] of Object.entries(fields))
      if (p[k] === undefined || p[k] === null || p[k] === '') {
        p[k] = value
        changed = true
      }
    usedNames.add(nameKey(name))
    usedVariants.add(key)
    if (typeof fields.hue === 'number' && !hues.get(type)?.includes(fields.hue))
      hues.set(type, [...(hues.get(type) ?? []), fields.hue])
  }
  return changed
}
export const IDENTITY_MIGRATION = 3
export function migrateGuardianIdentities(state: WorkspaceState): boolean {
  if (state.extensions.guardianIdentityMigration === IDENTITY_MIGRATION) return false
  if (!Object.keys(state.guardians).length) return false
  normalizeGuardianIdentities(state)
  dedupeGuardianNames(state)
  const ordered = orderedGuardians(state),
    hues = new Map<Species, number[]>()
  for (const { id, p } of ordered) {
    const type = resolveGuardianType(p)
    if (!type) continue
    const previous = hues.get(type) ?? [],
      h = typeof p.hue === 'number' ? p.hue : 0
    if (previous.some(n => hueDistance(n, h) < 40)) p.hue = chooseHue(previous, guardianSeed(id))
    hues.set(type, [...previous, Number(p.hue)])
  }
  state.extensions.guardianIdentityMigration = IDENTITY_MIGRATION
  return true
}
export function renameGuardian(state: WorkspaceState, id: string, name: string) {
  const p = asObject(state.guardians[id]),
    next = name.trim()
  if (!Object.hasOwn(state.guardians, id) || !next || next.length > 80)
    throw Error('Enter a Guardian name of 1–80 characters.')
  if (
    Object.entries(state.guardians).some(
      ([other, raw]) => other !== id && nameKey(display(other, asObject(raw))) === nameKey(next),
    )
  )
    throw Error('Another Guardian is already named ' + next)
  p.customName = next
  p.individualName = next
  p.displayName = next
}
export function guardianPresentation(id: string, p: JsonObject) {
  const type = resolveGuardianType(p)
  return {
    name: str(p.displayName) || str(p.individualName) || str(p.customName) || str(p.name) || id,
    canon: type ? GUARDIANS[type].canon : undefined,
    species: type ? GUARDIANS[type].species : undefined,
    hue: typeof p.hue === 'number' ? p.hue : 0,
    accent: /^#[0-9a-f]{6}$/i.test(str(p.accent)) ? str(p.accent) : type ? GUARDIANS[type].accent : '#b79ad9',
    personality: str(p.personality) || (type ? GUARDIANS[type].personality : ''),
  }
}

// Favorite care item from the original registry (used by guardian-care.ts).
export function guardianFavorite(p: JsonObject) {
  const type = resolveGuardianType(p)
  return type
    ? { id: GUARDIANS[type].favoriteItem as string, label: GUARDIANS[type].favoriteLabel as string }
    : undefined
}
