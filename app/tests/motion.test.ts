import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  BONE_NAMES,
  CLIPS,
  PIVOTS,
  REST,
  apply,
  boneTransforms,
  buildMesh,
  clipLength,
  profileFor,
  sample,
  weightsAt,
} from '../src/ui/avatar/motion'

const sum = (w: Record<string, number | undefined>) => Object.values(w).reduce((s: number, v) => s + (v ?? 0), 0)

describe('Velora motion rig', () => {
  it('weights every point of the canvas fully, with her legs planted and her head on the head bone', () => {
    for (const profile of ['limb', 'garment'] as const)
      for (let y = 0; y <= 920; y += 23)
        for (let x = 0; x <= 420; x += 21) expect(sum(weightsAt(x, y, profile))).toBeCloseTo(1, 5)
    expect(weightsAt(200, 700, 'garment')).toEqual({ ground: 1 })
    expect(weightsAt(210, 150, 'garment').head).toBeCloseTo(1, 5)
  })
  it('her arms bend her skin, hands and cuffs to the fingertips; a skirt beside her hand stays with her body', () => {
    expect(weightsAt(124, 470, 'limb').forearmL).toBeGreaterThan(0.9)
    expect(weightsAt(296, 470, 'limb').forearmR).toBeGreaterThan(0.9)
    expect(weightsAt(124, 470, 'garment').forearmL ?? 0).toBe(0)
    expect(weightsAt(147, 320, 'garment').armL).toBeGreaterThan(0.9)
    expect(weightsAt(210, 320, 'garment').armL ?? 0).toBe(0)
    expect(profileFor('skin', '-hands')).toBe('limb')
    expect(profileFor('top', '-cuff')).toBe('limb')
    expect(profileFor('dress', '')).toBe('garment')
    expect(profileFor('skin', '-bare')).toBe('garment')
  })
  it('stands still at rest; her feet never move; joints stay attached when a parent bone turns', () => {
    for (const m of Object.values(boneTransforms(REST)))
      m.forEach((v, i) => expect(v).toBeCloseTo([1, 0, 0, 1, 0, 0][i], 9))
    const m = boneTransforms({ angles: { chest: 3, armL: -6, forearmL: 4 }, shift: [2, -1] })
    expect(m.ground).toEqual([1, 0, 0, 1, 0, 0])
    const elbow = apply(m.armL, PIVOTS.forearmL),
      e2 = apply(m.forearmL, PIVOTS.forearmL)
    expect(e2[0]).toBeCloseTo(elbow[0], 6)
    expect(e2[1]).toBeCloseTo(elbow[1], 6)
    const neck = apply(m.chest, PIVOTS.head)
    expect(apply(m.head, PIVOTS.head)[0]).toBeCloseTo(neck[0], 6)
  })
  it('plays the baked Quaternius clips: a gentle looping idle and a one-shot cheer with still arms', () => {
    const src = JSON.parse(readFileSync('src/ui/avatar/motion-clips.json', 'utf8'))
    expect(src.source).toMatch(/Quaternius.*CC0/)
    expect(CLIPS.idle.loop).toBe(true)
    expect(CLIPS.cheer.loop).toBe(false)
    const a = sample(CLIPS.idle, 0),
      b = sample(CLIPS.idle, clipLength(CLIPS.idle))
    for (const k of BONE_NAMES) expect(a.angles[k] ?? 0).toBeCloseTo(b.angles[k] ?? 0, 5)
    for (const v of Object.values(CLIPS.idle.bones)) for (const x of v) expect(Math.abs(x)).toBeLessThan(4)
    for (const k of ['armL', 'forearmL', 'armR', 'forearmR'])
      expect(CLIPS.cheer.bones[k].every(x => x === 0)).toBe(true)
    expect(sample(CLIPS.cheer, 99)).toEqual(sample(CLIPS.cheer, clipLength(CLIPS.cheer)))
    expect(sample(CLIPS.idle, 0.7, 2).angles.chest).toBeCloseTo(2 * sample(CLIPS.idle, 0.7, 1).angles.chest!, 6)
  })
  it('builds a mesh that covers the whole canvas with valid bone indices', () => {
    const m = buildMesh(8, 'garment')
    const n = m.pos.length / 2
    expect(n).toBeLessThan(65536)
    expect(Math.max(...m.tris)).toBe(n - 1)
    expect(m.pos[m.pos.length - 2]).toBe(420)
    expect(m.pos[m.pos.length - 1]).toBe(920)
    for (let i = 0; i < m.idx.length; i++) expect(m.idx[i]).toBeLessThan(BONE_NAMES.length)
  })
})
