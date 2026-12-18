import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import cast from '../src/ui/magic/room-cast.json' with { type: 'json' }

const pub = join(__dirname, '..', 'public', 'assets', 'scenes', 'cast')
const rooms = cast as unknown as Record<
  string,
  { actor: string; x: number; y: number; w: number; h?: number; to?: number[]; art?: string }[]
>
const ACTORS = [
  'weather',
  'flame',
  'book',
  'quill',
  'butterfly',
  'petals',
  'helper',
  'bubbles',
  'glow',
  'fireflies',
  'drift',
  'float',
  'comet',
]

describe('room cast', () => {
  it('places actors inside the painting for the four living rooms', () => {
    expect(
      Object.keys(rooms)
        .filter(k => k !== 'note')
        .sort(),
    ).toEqual([
      'atelier',
      'council',
      'games',
      'home',
      'journal',
      'learn',
      'observatory',
      'sanctuary',
      'study',
      'trials',
    ])
    for (const [room, list] of Object.entries(rooms)) {
      if (room === 'note') continue
      for (const a of list) {
        expect(ACTORS, room).toContain(a.actor)
        for (const v of [a.x, a.y, ...(a.to ?? [])]) expect(v >= 0 && v <= 100, `${room} ${a.actor}`).toBe(true)
        expect(a.w > 0 && a.w <= (a.actor === 'fireflies' ? 100 : 30)).toBe(true)
      }
      for (const kind of ['flame', 'helper'])
        expect(
          list.some(a => a.actor === kind),
          `${room} ${kind}`,
        ).toBe(true)
    }
  })
  it('only uses shipped art, with provenance', () => {
    for (const list of Object.values(rooms))
      if (Array.isArray(list))
        for (const a of list) {
          if (a.actor === 'helper')
            expect(
              existsSync(
                a.art!.includes('/')
                  ? join(pub, 'stickers', a.art + '.webp')
                  : join(pub, 'assistants', a.art + '.webp'),
              ),
              a.art,
            ).toBe(true)
          if (a.actor === 'drift' || a.actor === 'float')
            expect(existsSync(join(pub, 'stickers', a.art + '.webp')), a.art).toBe(true)
          if (a.actor === 'butterfly') expect(existsSync(join(pub, 'stickers', a.art + '.webp')), a.art).toBe(true)
        }
    for (const f of [
      'flames/arcane-1',
      'flames/arcane-2',
      'flames/arcane-3',
      'flames/arcane-4',
      'stickers/relics/star-grimoire',
      'stickers/relics/open-star-atlas',
      'stickers/relics/starlit-quill',
      'stickers/nature/drifting-petals',
    ])
      expect(existsSync(join(pub, f + '.webp')), f).toBe(true)
    const manifest = JSON.parse(readFileSync(join(pub, 'asset-manifest.json'), 'utf8'))
    expect(manifest.files.length).toBeGreaterThanOrEqual(79)
    expect(readFileSync(join(pub, 'PROVENANCE.md'), 'utf8')).toMatch(/approved by the owner/)
  })
})
