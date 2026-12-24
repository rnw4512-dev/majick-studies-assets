import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import depth from '../src/ui/magic/depth-v2.json' with { type: 'json' }
import { groundAvatar } from '../src/ui/avatar/ground'

// Depth-v2 rooms (Dec 24 art pack): new paintings for Study Hall, Learning Lab and Game Realm, their own
// calibration, placed decor, and the scholar standing on the painted floor.
type Room = {
  painting: string
  floor: { foot: number[]; area: number[]; standing: number }
  anchors: { x: number; y: number; kind: string; fx?: string; area?: number[] }[]
  cast: { actor: string; x: number; y: number; w: number; h?: number }[]
  decor: { file: string; x: number; y: number; h: number; motion: string; front?: boolean }[]
}
const rooms = depth.rooms as unknown as Record<string, Room>
const dir = 'public/assets/scenes/'
const inside = (v: number, max = 100) => v >= 0 && v <= max

describe('depth-v2 rooms', () => {
  it('has a desktop and compact painting for each room, plus the props and window masks it uses', () => {
    expect(Object.keys(rooms).sort()).toEqual(['games', 'learn', 'study'])
    for (const [room, r] of Object.entries(rooms)) {
      const name = r.painting.replace(/\.webp$/, '')
      for (const f of [name + '.webp', name + '-820.webp']) expect(existsSync(dir + f), room + ' ' + f).toBe(true)
      for (const d of r.decor) expect(existsSync(dir + 'depth-v2/props/' + d.file + '.webp'), d.file).toBe(true)
      if (r.cast.some(a => a.actor === 'weather'))
        expect(existsSync(dir + 'weather/' + name + '-glass.webp'), room + ' glass').toBe(true)
    }
  })
  it('keeps every effect, actor and object inside its painting', () => {
    for (const [room, r] of Object.entries(rooms)) {
      for (const a of r.anchors) expect(inside(a.x) && inside(a.y), room + ' anchor').toBe(true)
      for (const a of r.cast)
        expect(inside(a.x) && inside(a.y) && inside(a.x + a.w) && inside(a.y + (a.h ?? 0)), room + ' ' + a.actor).toBe(
          true,
        )
      // Foreground plants may run off the bottom edge, like a plant just in front of the viewer.
      for (const d of r.decor) expect(inside(d.x) && inside(d.y, d.front ? 105 : 100), room + ' ' + d.file).toBe(true)
    }
  })
  it('keeps arcane flames small enough to sit on a candle or in a lantern, and adds no stray floating filler', () => {
    for (const r of Object.values(rooms)) {
      for (const a of r.cast.filter(a => a.actor === 'flame')) expect(a.w).toBeLessThanOrEqual(2.6)
      expect(r.cast.filter(a => a.actor === 'drift')).toEqual([])
      for (const d of r.decor) expect(['still', 'hover', 'write', 'turn', 'glow', 'sway']).toContain(d.motion)
    }
  })
  it('varies how much decor each room has, and hangs the public-domain star map in the Study Hall', () => {
    const counts = Object.fromEntries(Object.entries(rooms).map(([k, r]) => [k, r.decor.length]))
    expect(counts.study).toBeGreaterThan(counts.learn)
    expect(counts.learn).toBeGreaterThan(counts.games)
    expect(rooms.study.decor.map(d => d.file)).toContain('celestial-map-durer-1515')
  })
  it('keeps the Game Realm portal for game-start reactions', () => {
    expect(rooms.games.anchors.filter(a => a.fx === 'portal').length).toBeGreaterThan(0)
  })
  it('stands the scholar inside each room floor', () => {
    for (const r of Object.values(rooms)) {
      const [x1, y1, x2, y2] = r.floor.area
      expect(r.floor.foot[0] >= x1 && r.floor.foot[0] <= x2 && r.floor.foot[1] >= y1 && r.floor.foot[1] <= y2).toBe(
        true,
      )
    }
  })
  it('records provenance, and every file matches its recorded checksum', () => {
    const manifest = JSON.parse(readFileSync(dir + 'depth-v2/asset-manifest.json', 'utf8')) as {
      files: { file: string; sha256: string }[]
    }
    for (const f of manifest.files)
      expect(
        createHash('sha256')
          .update(readFileSync(dir + 'depth-v2/' + f.file))
          .digest('hex'),
        f.file,
      ).toBe(f.sha256)
    const provenance = readFileSync(dir + 'depth-v2/PROVENANCE.md', 'utf8')
    expect(provenance).toMatch(/Dürer/)
    expect(provenance).toMatch(/Public Domain|CC0/)
  })
})

describe('groundAvatar', () => {
  const floor = { foot: [77, 92], area: [63, 65, 88, 98], standing: 59 },
    light = { warm: '#ffc276', cool: '#a8c9ff' }
  const cover = { left: 0, top: -90, width: 1042, height: 586 },
    viewport = { width: 1042, height: 496 }
  it('puts her soles on the painted floor point, sized to the painting', () => {
    const g = groundAvatar(cover, viewport, null, floor, light)!
    const soles = g.top + g.height * (1 - (95 + 690 - 762) / 690)
    expect(Math.abs(g.left + g.width / 2 - 0.77 * 1042)).toBeLessThan(1)
    expect(Math.abs(soles - (-90 + 0.92 * 586))).toBeLessThan(1)
    expect(g.height).toBeLessThanOrEqual(0.77 * 496 + 0.01)
    expect(g.top).toBeGreaterThanOrEqual(0)
  })
  it('steps clear of the name plaque, and stays inside the stage', () => {
    const plaque = { left: 0, top: 380, right: 900, bottom: 480 }
    const g = groundAvatar(cover, viewport, plaque, floor, light)!
    expect(g.left).toBeGreaterThanOrEqual(plaque.right)
    expect(g.left + g.width).toBeLessThanOrEqual(viewport.width)
  })
  it('keeps the earlier stage position when no clear floor fits', () => {
    expect(groundAvatar(cover, viewport, { left: 0, top: 0, right: 1042, bottom: 496 }, floor, light)).toBeNull()
    expect(groundAvatar(null, viewport, null, floor, light)).toBeNull()
  })
})
