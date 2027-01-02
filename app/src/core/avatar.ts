// The scholar's avatar (owner request, Dec 9): skin tone, hairstyle, hair colour, legwear, footwear and jewelry,
// saved inside the scholar workspace at extensions.avatarV1. Purely cosmetic: never touches XP, bond or rewards.
// Layers come from the owner's Dec 9 ChatGPT sheets, cut and fitted on one shared canvas (see
// public/assets/avatar/PROVENANCE.md); the catalog lists only fitted, checked layers.
import catalog from './avatar-catalog.json'
import type { Json, JsonObject, WorkspaceState } from './workspace'

export type AvatarCategory =
  | 'skin'
  | 'eyes'
  | 'contour'
  | 'highlight'
  | 'blush'
  | 'freckles'
  | 'eyeshadow'
  | 'eyeliner'
  | 'lashes'
  | 'brows'
  | 'lips'
  | 'accents'
  | 'hair'
  | 'legwear'
  | 'bottom'
  | 'top'
  | 'dress'
  | 'footwear'
  | 'outerwear'
  | 'necklace'
  | 'earrings'
export type AvatarItem = { id: string; name: string; back?: boolean; cuff?: boolean; hide?: boolean }
export const AVATAR_CANVAS = catalog.canvas
export const AVATAR_ITEMS = catalog.categories as Record<AvatarCategory, AvatarItem[]>
// Hair colours are a tint on the painted brown hair (CSS filter), so every style comes in every colour.
export const HAIR_COLORS: { id: string; name: string; filter: string }[] = [
  { id: 'natural', name: 'Natural brown', filter: 'none' },
  { id: 'midnight', name: 'Midnight black', filter: 'brightness(.55) contrast(1.15) saturate(.7)' },
  { id: 'auburn', name: 'Auburn', filter: 'sepia(.45) saturate(2.4) hue-rotate(-14deg) brightness(1.12)' },
  { id: 'honey', name: 'Honey blonde', filter: 'sepia(.5) saturate(1.5) brightness(1.85) contrast(.92)' },
  { id: 'moonsilver', name: 'Moon silver', filter: 'grayscale(1) brightness(2.1) contrast(.9)' },
  { id: 'amethyst', name: 'Amethyst', filter: 'sepia(.6) saturate(2.2) hue-rotate(225deg) brightness(1.25)' },
]
// Saved slots, and the drawing order (shoes go under skirts, trousers and gowns, as worn): the hair's back piece goes behind the body, legwear under pants and skirts,
// the top (vests) over the waistband, a dress in place of both, shoes over the hem, robes and cloaks over the outfit,
// the necklace under the hair's front piece, earrings on top. A dress and a top or bottom are never worn together.
export function wearing(look: AvatarLook, cat: AvatarCategory, id: string): AvatarLook {
  const next = { ...look, [cat]: id }
  if (id && cat === 'dress') {
    next.top = ''
    next.bottom = ''
  }
  if (id && (cat === 'top' || cat === 'bottom')) next.dress = ''
  return next
}
export const MAKEUP: AvatarCategory[] = [
  'lips',
  'blush',
  'eyeshadow',
  'eyeliner',
  'lashes',
  'brows',
  'highlight',
  'contour',
  'freckles',
  'accents',
]
export const LAYER_ORDER: AvatarCategory[] = [
  'skin',
  'eyes',
  ...MAKEUP,
  'legwear',
  'bottom',
  'top',
  'dress',
  'footwear',
  'outerwear',
  'necklace',
  'hair',
  'earrings',
]
// Her hands are their own layer over skirts, trousers, dresses and shirts (they hang in front of a flared skirt),
// and under coats so bell sleeves still fall over them. A sleeve that reaches her wrist has a '-cuff' piece (its cuff
// and the cuff's shadow on her wrist) drawn over her hands, so her arm goes into the sleeve.
const DRAW: [AvatarCategory, string][] = [
  ['hair', '-back'],
  ['skin', ''],
  ['eyes', ''],
  ['contour', ''],
  ['highlight', ''],
  ['blush', ''],
  ['freckles', ''],
  ['eyeshadow', ''],
  ['eyeliner', ''],
  ['lashes', ''],
  ['brows', ''],
  ['lips', ''],
  ['accents', ''],
  ['legwear', ''],
  ['footwear', ''],
  ['bottom', ''],
  ['top', ''],
  ['dress', ''],
  ['skin', '-hands'],
  ['top', '-cuff'],
  ['dress', '-cuff'],
  ['outerwear', ''],
  ['necklace', ''],
  ['hair', '-front'],
  ['earrings', ''],
]
export const OPTIONAL: AvatarCategory[] = [
  'eyes',
  ...MAKEUP,
  'hair',
  'legwear',
  'bottom',
  'top',
  'dress',
  'footwear',
  'outerwear',
  'necklace',
  'earrings',
]

export type AvatarLook = {
  skin: string
  eyes: string
  lips: string
  blush: string
  eyeshadow: string
  eyeliner: string
  lashes: string
  brows: string
  highlight: string
  contour: string
  freckles: string
  accents: string
  hair: string
  hairColor: string
  legwear: string
  bottom: string
  top: string
  dress: string
  footwear: string
  outerwear: string
  necklace: string
  earrings: string
}
export const DEFAULT_LOOK: AvatarLook = {
  skin: 'tone3-medium',
  eyes: '',
  lips: '',
  blush: '',
  eyeshadow: '',
  eyeliner: '',
  lashes: '',
  brows: '',
  highlight: '',
  contour: '',
  freckles: '',
  accents: '',
  hair: 'long-curls',
  hairColor: 'natural',
  legwear: '',
  bottom: '',
  top: '',
  dress: '',
  footwear: 'ankle-boots-violet',
  outerwear: '',
  necklace: '',
  earrings: '',
}

const has = (cat: AvatarCategory, id: string) => AVATAR_ITEMS[cat].some(i => i.id === id)
const str = (v: Json | undefined) => (typeof v === 'string' ? v : undefined)
const object = (v: Json | undefined): JsonObject => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

// Reads the saved look; anything unknown (a removed item, a damaged value) falls back to the default for that slot.
export function avatarLook(state: WorkspaceState): AvatarLook {
  const saved = object(state.extensions.avatarV1)
  const look = { ...DEFAULT_LOOK }
  for (const cat of LAYER_ORDER) {
    const v = str(saved[cat])
    if (v === undefined) continue
    if (v === '' && OPTIONAL.includes(cat)) look[cat] = ''
    else if (has(cat, v)) look[cat] = v
  }
  const color = str(saved.hairColor)
  if (color && HAIR_COLORS.some(c => c.id === color)) look.hairColor = color
  return look
}
export const hasSavedLook = (state: WorkspaceState) => Object.keys(object(state.extensions.avatarV1)).length > 0

// Validates and saves the whole look; unknown ids are refused rather than stored.
export function saveAvatarLook(state: WorkspaceState, next: AvatarLook, now = Date.now()) {
  for (const cat of LAYER_ORDER) {
    const v = next[cat] ?? ''
    if (!(v === '' && OPTIONAL.includes(cat)) && !has(cat, v))
      throw Error('That ' + cat + ' choice is not in the wardrobe.')
  }
  if (!HAIR_COLORS.some(c => c.id === next.hairColor)) throw Error('That hair colour is not in the wardrobe.')
  state.extensions.avatarV1 = { ...DEFAULT_LOOK, ...next, savedAt: new Date(now).toISOString() }
}

// The scholar's own name for her avatar, kept apart from the look (naming her is not saving a look).
export const AVATAR_NAME_MAX = 24
const NAME = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u
const cleanName = (v: string) => v.trim().replace(/\s+/g, ' ')
export const validAvatarName = (v: string) => {
  const n = cleanName(v)
  return n.length > 0 && [...n].length <= AVATAR_NAME_MAX && NAME.test(n)
}
/** The saved avatar name, or '' when none is saved (or the saved value is damaged). */
export function avatarName(state: WorkspaceState): string {
  const v = object(state.extensions.avatarNameV1).name
  return typeof v === 'string' && validAvatarName(v) ? cleanName(v) : ''
}
/** Saves a name (letters, numbers, spaces, . ' - ; up to 24 characters); an empty name clears it. */
export function saveAvatarName(state: WorkspaceState, name: string, now = Date.now()) {
  const n = cleanName(name)
  if (!n) {
    delete state.extensions.avatarNameV1
    return
  }
  if (!validAvatarName(n))
    throw Error('Use up to ' + AVATAR_NAME_MAX + ' letters, numbers, spaces, apostrophes, periods or hyphens.')
  state.extensions.avatarNameV1 = { name: n, savedAt: new Date(now).toISOString() }
}

export const avatarLayerSrc = (base: string, cat: AvatarCategory, file: string) =>
  base + 'assets/avatar/' + cat + '/' + file + '.webp'
// Hair comes in two pieces drawn for this body (behind and in front of it); both take the hair colour.
export function avatarLayers(look: AvatarLook) {
  const tint = HAIR_COLORS.find(c => c.id === look.hairColor)!.filter
  // Some hairstyles are one piece drawn over the body (back: false in the catalog): they have no back piece.
  const oneLayer = AVATAR_ITEMS.hair.find(i => i.id === look.hair)?.back === false
  const cuffed = (cat: AvatarCategory) => AVATAR_ITEMS[cat].find(i => i.id === look[cat])?.cuff === true
  const layers = DRAW.filter(
    ([cat, part]) =>
      look[cat] && !(cat === 'hair' && part === '-back' && oneLayer) && !(part === '-cuff' && !cuffed(cat)),
  ).map(([cat, part]) => ({ cat, part, id: look[cat], file: look[cat] + part, filter: cat === 'hair' ? tint : 'none' }))
  // Under a dress her camisole and shorts are replaced by her own skin tone, so they never show through cutouts,
  // off-shoulder necklines or leg slits.
  // Under a shirt, blouse or hoodie (not a vest, which is worn over the camisole) the camisole alone is replaced.
  const bare = look.dress ? '-bare' : look.top && !look.top.startsWith('vest') ? '-bare-top' : ''
  if (bare)
    layers.splice(layers.findIndex(l => l.cat === 'skin') + 1, 0, {
      cat: 'skin',
      part: bare,
      id: look.skin,
      file: look.skin + bare,
      filter: 'none',
    })
  // Under a coat, robe or cloak, the top or dress (and its bare-skin layer) only shows inside the coat or away from
  // her arms, so sleeves never poke out beside the coat's sleeves (outerwear/<id>-under mask).
  // Shoes drawn worn on her feet (catalog hide: true) come with a footwear/<id>-hide mask: her foot and leg (and tights)
  // are hidden where the shoe holds them, so her foot is inside the shoe instead of showing around it.
  const hide = AVATAR_ITEMS.footwear.find(i => i.id === look.footwear)?.hide === true ? look.footwear + '-hide' : ''
  return layers.map(l => {
    if (hide && ((l.cat === 'skin' && l.part === '') || l.cat === 'legwear'))
      return { ...l, mask: hide, maskCat: 'footwear' as AvatarCategory }
    return {
      ...l,
      mask:
        look.outerwear && (l.cat === 'top' || l.cat === 'dress' || l.part.startsWith('-bare'))
          ? look.outerwear + '-under'
          : '',
      maskCat: 'outerwear' as AvatarCategory,
    }
  })
}
