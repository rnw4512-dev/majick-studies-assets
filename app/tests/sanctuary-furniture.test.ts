import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { newWorkspace } from '../src/core/workspace'
import {
  FURNITURE,
  readFurniture,
  addFurniture,
  moveFurniture,
  resizeFurniture,
  flipFurniture,
  removeFurniture,
  drawOrder,
  depthScale,
  MAX_PIECES,
  FLOOR,
} from '../src/core/sanctuary-furniture'
const fresh = () => newWorkspace('t', '2026-12-12T00:00:00Z').state
describe('Sanctuary furniture', () => {
  it('has art on disk for every catalogue piece, recorded in the provenance', () => {
    const prov = readFileSync('public/assets/sanctuary/furniture/PROVENANCE.md', 'utf8')
    expect(prov).toMatch(/ChatGPT/)
    for (const f of FURNITURE) {
      expect(existsSync('public/assets/sanctuary/furniture/' + f.id + '.webp')).toBe(true)
      expect(prov).toContain(f.id + '.webp')
    }
    expect(new Set(FURNITURE.map(f => f.id)).size).toBe(FURNITURE.length)
  })
  it('starts empty and places, moves, resizes, flips and puts away pieces', () => {
    const s = fresh()
    expect(readFurniture(s)).toEqual([])
    addFurniture(s, 'canopy-bed', 'a')
    addFurniture(s, 'yarn-ball', 'b', { u: 0.4, v: 0.9 })
    expect(readFurniture(s).map(p => p.id)).toEqual(['canopy-bed', 'yarn-ball'])
    moveFurniture(s, 'a', 0.7, 0.6)
    expect(readFurniture(s)[0]).toMatchObject({ u: 0.7, v: 0.6 })
    resizeFurniture(s, 'a', 1.5)
    flipFurniture(s, 'a')
    expect(readFurniture(s)[0]).toMatchObject({ scale: 1.5, flip: true })
    removeFurniture(s, 'b')
    expect(readFurniture(s).map(p => p.key)).toEqual(['a'])
  })
  it('keeps pieces on the painted floor and within sensible sizes', () => {
    const s = fresh()
    addFurniture(s, 'fountain', 'f')
    moveFurniture(s, 'f', -3, 0)
    expect(readFurniture(s)[0]).toMatchObject({ u: FLOOR.uMin, v: FLOOR.vMin })
    moveFurniture(s, 'f', 9, 9)
    expect(readFurniture(s)[0]).toMatchObject({ u: FLOOR.uMax, v: FLOOR.vMax })
    resizeFurniture(s, 'f', 99)
    expect(readFurniture(s)[0].scale).toBe(2)
    resizeFurniture(s, 'f', 0)
    expect(readFurniture(s)[0].scale).toBe(0.5)
    expect(() => moveFurniture(s, 'f', NaN, 0.6)).toThrow()
    expect(depthScale(FLOOR.vMin)).toBeLessThan(depthScale(FLOOR.vMax))
  })
  it('refuses unknown pieces, duplicate keys and more than the room holds', () => {
    const s = fresh()
    expect(() => addFurniture(s, 'spaceship', 'x')).toThrow()
    addFurniture(s, 'gold-ball', 'k')
    expect(() => addFurniture(s, 'gold-ball', 'k')).toThrow()
    for (let i = 1; i < MAX_PIECES; i++) addFurniture(s, 'gold-ball', 'k' + i)
    expect(() => addFurniture(s, 'gold-ball', 'over')).toThrow(/up to/)
  })
  it('ignores damaged saved entries and never touches rewards', () => {
    const s = fresh()
    const before = JSON.stringify(s.rewards) + JSON.stringify(s.guardians)
    s.extensions.sanctuaryFurnitureV1 = {
      pieces: [
        { key: 'a', id: 'cottage', u: 0.5, v: 0.8 },
        { key: 'b', id: 'nope', u: 0.5, v: 0.8 },
        { key: 'c', id: 'cottage', u: 'x', v: 1 },
        null,
        'bad',
      ],
    } as never
    expect(readFurniture(s).map(p => p.key)).toEqual(['a'])
    addFurniture(s, 'teepee', 't')
    moveFurniture(s, 't', 0.3, 0.7)
    expect(JSON.stringify(s.rewards) + JSON.stringify(s.guardians)).toBe(before)
  })
  it('draws nearer pieces in front of farther ones', () => {
    const s = fresh()
    addFurniture(s, 'cottage', 'back', { u: 0.5, v: 0.6 })
    addFurniture(s, 'yarn-ball', 'front', { u: 0.5, v: 0.95 })
    expect(drawOrder(readFurniture(s).reverse()).map(p => p.key)).toEqual(['back', 'front'])
  })
})
