import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { newWorkspace } from '../src/core/workspace'
import {
  MAKEUP,
  avatarLook,
  saveAvatarLook,
  avatarLayers,
  wearing,
  DEFAULT_LOOK,
  AVATAR_ITEMS,
  HAIR_COLORS,
  LAYER_ORDER,
  hasSavedLook,
} from '../src/core/avatar'
const fresh = () => newWorkspace('t', '2026-12-09T00:00:00Z').state
describe('Scholar avatar', () => {
  it('starts from a default look made of real wardrobe items', () => {
    const s = fresh()
    expect(avatarLook(s)).toEqual(DEFAULT_LOOK)
    expect(hasSavedLook(s)).toBe(false)
    for (const cat of LAYER_ORDER)
      if (DEFAULT_LOOK[cat]) expect(AVATAR_ITEMS[cat].map(i => i.id)).toContain(DEFAULT_LOOK[cat])
  })
  it('offers 5 skin tones, 16 hairstyles, 6 hair colours, 68 shoes, 24 legwear, 42 pants and skirts, 27 tops and vests, 19 dresses, 24 robes, coats and cloaks, 4 necklaces and 4 earrings, all on disk', () => {
    expect([
      AVATAR_ITEMS.skin.length,
      AVATAR_ITEMS.hair.length,
      HAIR_COLORS.length,
      AVATAR_ITEMS.footwear.length,
      AVATAR_ITEMS.legwear.length,
      AVATAR_ITEMS.bottom.length,
      AVATAR_ITEMS.top.length,
      AVATAR_ITEMS.dress.length,
      AVATAR_ITEMS.outerwear.length,
      AVATAR_ITEMS.necklace.length,
      AVATAR_ITEMS.earrings.length,
    ]).toEqual([5, 16, 6, 68, 24, 42, 27, 19, 24, 4, 4])
    for (const cat of LAYER_ORDER)
      for (const i of AVATAR_ITEMS[cat])
        for (const f of cat === 'hair'
          ? i.back === false
            ? [i.id + '-front']
            : [i.id + '-back', i.id + '-front']
          : [i.id])
          expect(existsSync(`public/assets/avatar/${cat}/${f}.webp`), f).toBe(true)
    expect(readFileSync('public/assets/avatar/PROVENANCE.md', 'utf8')).toMatch(/ChatGPT/)
  })
  it('saves a look in the workspace and reads it back; only touches extensions.avatarV1', () => {
    const s = fresh(),
      before = JSON.stringify({ ...s, extensions: {} })
    const look = {
      ...DEFAULT_LOOK,
      skin: 'tone5-deep',
      eyes: 'eyes-amber',
      hair: 'box-braids',
      hairColor: 'auburn',
      legwear: 'socks-navy-star',
      bottom: 'skirt-forest-plaid',
      top: 'vest-plum',
      dress: '',
      footwear: 'sneakers-rose',
      outerwear: 'robe-forest-embroidered',
      necklace: 'necklace-crescent',
      earrings: '',
    }
    saveAvatarLook(s, look, Date.parse('2026-12-09T20:00:00Z'))
    expect(avatarLook(s)).toEqual(look)
    expect(hasSavedLook(s)).toBe(true)
    expect(JSON.stringify({ ...s, extensions: {} })).toBe(before)
    expect(s.rewards).toEqual(fresh().rewards)
  })
  it('under a dress her camisole and shorts are covered by a skin-tone layer; not without a dress', () => {
    const d = avatarLayers({ ...DEFAULT_LOOK, skin: 'tone5-deep', dress: 'ballgown-black-gold' }).map(x => x.file)
    expect(d.indexOf('tone5-deep-bare')).toBe(d.indexOf('tone5-deep') + 1)
    expect(avatarLayers({ ...DEFAULT_LOOK, bottom: 'skirt-teal-long' }).some(x => x.part.startsWith('-bare'))).toBe(
      false,
    )
    expect(avatarLayers({ ...DEFAULT_LOOK, top: 'hoodie-black-zip' }).map(x => x.file)).toContain(
      'tone3-medium-bare-top',
    )
    expect(avatarLayers({ ...DEFAULT_LOOK, top: 'vest-plum' }).some(x => x.part.startsWith('-bare'))).toBe(false)
    for (const t of AVATAR_ITEMS.skin) expect(existsSync(`public/assets/avatar/skin/${t.id}-bare-top.webp`)).toBe(true)
    for (const t of AVATAR_ITEMS.skin) expect(existsSync(`public/assets/avatar/skin/${t.id}-bare.webp`)).toBe(true)
  })
  it('eye colours: 8 iris tints drawn just above the skin, natural brown by default', () => {
    expect(AVATAR_ITEMS.eyes.length).toBe(8)
    expect(DEFAULT_LOOK.eyes).toBe('')
    const l = avatarLayers({ ...DEFAULT_LOOK, eyes: 'eyes-emerald' }).map(x => x.file)
    expect(l.indexOf('eyes-emerald')).toBe(l.indexOf('tone3-medium') + 1)
    for (const i of AVATAR_ITEMS.eyes) expect(existsSync(`public/assets/avatar/eyes/${i.id}.webp`)).toBe(true)
    const s = fresh()
    saveAvatarLook(s, { ...DEFAULT_LOOK, eyes: 'eyes-violet' })
    expect(avatarLook(s).eyes).toBe('eyes-violet')
  })
  it('under a coat the top, dress and bare-skin layers are masked to the coat; nothing else is', () => {
    const l = avatarLayers({ ...DEFAULT_LOOK, top: 'top-cream-bow-blouse', outerwear: 'robe-forest-embroidered' })
    expect(
      l
        .filter(x => x.mask && x.maskCat === 'outerwear')
        .map(x => x.cat + x.part)
        .sort(),
    ).toEqual(['skin-bare-top', 'top', 'top-cuff'])
    expect(l.find(x => x.cat === 'top')!.mask).toBe('robe-forest-embroidered-under')
    expect(
      avatarLayers({ ...DEFAULT_LOOK, top: 'top-cream-bow-blouse' }).some(x => x.mask && x.maskCat === 'outerwear'),
    ).toBe(false)
    for (const i of AVATAR_ITEMS.outerwear)
      expect(existsSync(`public/assets/avatar/outerwear/${i.id}-under.webp`)).toBe(true)
  })
  it('makeup: ten optional kinds, drawn over the skin and under the hair, saved with the look', () => {
    expect(MAKEUP.map(m => AVATAR_ITEMS[m].length)).toEqual([10, 8, 8, 8, 8, 24, 6, 6, 6, 6])
    for (const m of MAKEUP) {
      expect(DEFAULT_LOOK[m]).toBe('')
      for (const i of AVATAR_ITEMS[m]) expect(existsSync(`public/assets/avatar/${m}/${i.id}.webp`), i.id).toBe(true)
    }
    const l = avatarLayers({
      ...DEFAULT_LOOK,
      lips: 'lips-berry',
      blush: 'blush-soft-pink',
      lashes: 'lashes-dolly',
    }).map(x => x.file)
    expect(l.indexOf('blush-soft-pink')).toBeGreaterThan(l.indexOf('tone3-medium'))
    expect(l.indexOf('lips-berry')).toBeLessThan(l.indexOf('long-curls-front'))
    const s = fresh()
    saveAvatarLook(s, { ...DEFAULT_LOOK, lips: 'lips-plum', brows: 'brows-natural-black' })
    expect(avatarLook(s)).toMatchObject({ lips: 'lips-plum', brows: 'brows-natural-black' })
  })
  it('one-piece hairstyles draw only their front piece', () => {
    const l = avatarLayers({ ...DEFAULT_LOOK, hair: 'braided-crown' })
    expect(l.filter(x => x.cat === 'hair').map(x => x.file)).toEqual(['braided-crown-front'])
  })
  it('a dress replaces the top and bottom, and a top or bottom replaces the dress', () => {
    const a = wearing({ ...DEFAULT_LOOK, top: 'vest-plum', bottom: 'pants-plum-star' }, 'dress', 'dress-ivory-ballroom')
    expect(a).toMatchObject({ dress: 'dress-ivory-ballroom', top: '', bottom: '' })
    expect(wearing(a, 'bottom', 'skirt-teal-long')).toMatchObject({ dress: '', bottom: 'skirt-teal-long' })
    expect(wearing(a, 'dress', '')).toMatchObject({ dress: '', top: '', bottom: '' })
  })
  it('refuses unknown items and falls back slot by slot for damaged saves', () => {
    const s = fresh()
    expect(() => saveAvatarLook(s, { ...DEFAULT_LOOK, hair: 'mohawk' })).toThrow(/hair/)
    expect(() => saveAvatarLook(s, { ...DEFAULT_LOOK, skin: '' })).toThrow(/skin/)
    expect(() => saveAvatarLook(s, { ...DEFAULT_LOOK, hairColor: 'neon' })).toThrow(/colour/)
    s.extensions.avatarV1 = {
      skin: 'tone1-fair',
      hair: 'gone',
      hairColor: 7,
      footwear: '',
      necklace: 'necklace-ribbon-choker',
    } as never
    expect(avatarLook(s)).toEqual({
      ...DEFAULT_LOOK,
      skin: 'tone1-fair',
      footwear: '',
      necklace: 'necklace-ribbon-choker',
    })
  })
  it('layers draw the hair back piece behind the body, legwear under shoes, the necklace under the hair front piece and earrings on top; hair colour tints both hair pieces only', () => {
    const l = avatarLayers({
      ...DEFAULT_LOOK,
      skin: 'tone2-light',
      eyes: '',
      hair: 'sleek-bob',
      hairColor: 'amethyst',
      legwear: 'tights-violet',
      bottom: 'pants-plum-star',
      top: 'vest-wine-laced',
      dress: '',
      footwear: 'tall-boots-black',
      outerwear: 'cloak-purple-fur',
      necklace: 'necklace-star-drop',
      earrings: 'earrings-crystal-drop',
    })
    expect(l.map(x => x.file)).toEqual([
      'sleek-bob-back',
      'tone2-light',
      'tights-violet',
      'tall-boots-black',
      'pants-plum-star',
      'vest-wine-laced',
      'tone2-light-hands',
      'cloak-purple-fur',
      'necklace-star-drop',
      'sleek-bob-front',
      'earrings-crystal-drop',
    ])
    expect(l.filter(x => x.cat === 'hair').every(x => /hue-rotate/.test(x.filter))).toBe(true)
    expect(l.filter(x => x.filter !== 'none').length).toBe(2)
    expect(avatarLayers({ ...DEFAULT_LOOK, hair: '', footwear: '' }).map(x => x.cat)).toEqual(['skin', 'skin'])
  })
  it('draws her hands over skirts, trousers, dresses and shirts but under coats', () => {
    for (const t of AVATAR_ITEMS.skin) expect(existsSync(`public/assets/avatar/skin/${t.id}-hands.webp`)).toBe(true)
    const files = avatarLayers({
      ...DEFAULT_LOOK,
      top: 'top-cream-jabot-blouse',
      bottom: 'skirt-black-pleated',
      outerwear: 'robe-forest-embroidered',
    }).map(x => x.cat + x.part)
    const h = files.indexOf('skin-hands')
    expect(h).toBeGreaterThan(files.indexOf('bottom'))
    expect(h).toBeGreaterThan(files.indexOf('top'))
    expect(h).toBeLessThan(files.indexOf('outerwear'))
    const d = avatarLayers({ ...DEFAULT_LOOK, dress: 'dress-forest-pinafore' }).map(x => x.cat + x.part)
    expect(d.indexOf('skin-hands')).toBeGreaterThan(d.indexOf('dress'))
  })
  it('puts the cuff of a sleeve that reaches her wrist in front of her hands, so her arm goes into the sleeve', () => {
    const cuffed = AVATAR_ITEMS.top.filter(t => (t as { cuff?: boolean }).cuff)
    expect(cuffed.length).toBeGreaterThan(10)
    for (const t of cuffed) expect(existsSync(`public/assets/avatar/top/${t.id}-cuff.webp`)).toBe(true)
    const l = avatarLayers({ ...DEFAULT_LOOK, top: cuffed[0].id, bottom: 'skirt-black-pleated' }).map(
      x => x.cat + x.part,
    )
    expect(l.indexOf('top-cuff')).toBe(l.indexOf('skin-hands') + 1)
    expect(avatarLayers({ ...DEFAULT_LOOK, top: 'vest-plum' }).map(x => x.part)).not.toContain('-cuff')
  })
  it('a shoe drawn on her feet hides her foot and tights where the shoe holds them', () => {
    const worn = AVATAR_ITEMS.footwear.filter(i => (i as { hide?: boolean }).hide)
    expect(worn.length).toBeGreaterThan(0)
    for (const i of worn) expect(existsSync(`public/assets/avatar/footwear/${i.id}-hide.webp`)).toBe(true)
    const l = avatarLayers({ ...DEFAULT_LOOK, footwear: worn[0].id, legwear: 'tights-navy' })
    expect(l.find(x => x.cat === 'skin' && x.part === '')).toMatchObject({
      mask: worn[0].id + '-hide',
      maskCat: 'footwear',
    })
    expect(l.find(x => x.cat === 'legwear')).toMatchObject({ mask: worn[0].id + '-hide', maskCat: 'footwear' })
    expect(avatarLayers({ ...DEFAULT_LOOK, footwear: 'tall-boots-black' }).find(x => x.cat === 'skin')!.mask).toBe('')
  })
})
