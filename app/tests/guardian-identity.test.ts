import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  normalizeGuardianIdentities,
  hueDistance,
  renameGuardian,
  dedupeGuardianNames,
} from '../src/core/guardian-identity'
import { hatchGuardian, growFromEffort, guardianView } from '../src/core/sanctuary'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { reviewLegacyBackup } from '../src/core/legacy-backup-preview'
import { MemoryBackend, LocalWorkspaceStore } from '../src/core/local-workspace'
const at = '2026-12-03T00:00:00Z'
const make = () => {
  const w = newWorkspace('test', at)
  w.state.guardians = {
    a: { id: 'a', type: 'luna', name: 'Velora', bond: 9, studyXP: 80 },
    b: { id: 'b', type: 'luna', name: 'Velora', bond: 7, studyXP: 90 },
  }
  return w
}
it('ports legacy default names, hash, accent and preserves rewards and saved identity on reorder', () => {
  const w = make(),
    s = w.state,
    before = structuredClone(s.rewards)
  normalizeGuardianIdentities(s)
  expect(s.guardians.a).toMatchObject({ displayName: 'Velora', hue: 0, accent: '#b79ad9', bond: 9, studyXP: 80 })
  expect(s.guardians.b).toMatchObject({ displayName: 'Nyelle', accent: '#8eb7e8', bond: 7, studyXP: 90 })
  expect(hueDistance(0, Number((s.guardians.b as { hue: number }).hue))).toBeGreaterThanOrEqual(40)
  const saved = structuredClone(s.guardians)
  s.guardians = { b: s.guardians.b, a: s.guardians.a }
  expect(normalizeGuardianIdentities(s)).toBe(false)
  expect(s.guardians).toEqual(saved)
  expect(s.rewards).toEqual(before)
  expect(parseBackup(exportBackup(w, at), 'test').state.guardians).toEqual(saved)
})
it('keeps custom names, uses unused variants and suffixes only after twelve', () => {
  const w = make(),
    s = w.state
  s.guardians.a = { type: 'luna', customName: 'Moonbeam' }
  for (let i = 0; i < 12; i++) s.guardians['extra' + i] = { type: 'luna', name: 'Luna' }
  normalizeGuardianIdentities(s)
  const names = Object.entries(s.guardians).map(([id, p]) => guardianView(id, p).name)
  expect(names[0]).toBe('Moonbeam')
  expect(new Set(names).size).toBe(names.length)
  expect(names.some(n => n.endsWith(' II'))).toBe(true)
})
it('hatches next individual and uses shared identity in effort notices', () => {
  const w = make(),
    s = w.state
  normalizeGuardianIdentities(s)
  s.eggs.x = { type: 'luna', progress: 1, goal: 1 }
  hatchGuardian(s, 'x')
  const p = s.guardians['hatch:x']
  expect(p).toMatchObject({ displayName: 'Selene', variantKey: 'luna:2' })
  expect(guardianView('hatch:x', p).name).toBe('Selene')
  growFromEffort(s)
  expect(s.sanctuary.lastStudyGrowth).toEqual([expect.stringContaining('Selene +3')])
})
it('legacy imports are deterministic and preserve original fields', async () => {
  const w = make()
  const blob = new Blob([
    JSON.stringify({
      type: 'MajickStudiesSave',
      schemaVersion: 1,
      exportedAt: at,
      state: { courses: {}, progress: {}, legacy: { pets: Object.values(w.state.guardians) } },
    }),
  ])
  const a = await reviewLegacyBackup(blob),
    b = await reviewLegacyBackup(blob)
  expect(a.convert(true)).toBe(b.convert(true))
})
it('persists old workspace identities once on initialize', async () => {
  const w = make(),
    backend = new MemoryBackend()
  await backend.compareAndSwap('test', null, w)
  const store = new LocalWorkspaceStore(backend, 'test', () => at)
  const next = await store.initialize(async () => {})
  expect(next.state.guardians.b).toMatchObject({ displayName: 'Nyelle' })
  expect(await store.initialize()).toEqual(next)
  expect(await backend.read('test')).toEqual(next)
  expect(next.state.rewards).toEqual(w.state.rewards)
})

it('uses all twelve original species names before numerals and rejects case-insensitive duplicate rename', () => {
  const s = newWorkspace('test', at).state
  for (let i = 0; i < 13; i++) s.guardians['g' + i] = { type: 'luna', name: 'Velora' }
  normalizeGuardianIdentities(s)
  const names = Object.entries(s.guardians).map(([id, p]) => guardianView(id, p).name)
  expect(new Set(names).size).toBe(13)
  expect(names.slice(0, 12).every(n => !/ [IVXLCDM]+$/.test(n))).toBe(true)
  expect(names[12]).toBe('Velora II')
  expect(() => renameGuardian(s, 'g1', ' velora ')).toThrow('Another Guardian is already named velora')
  expect(() => renameGuardian(s, 'g0', 'Velora')).not.toThrow()
  s.guardians.g1 = { type: 'luna', displayName: 'Velora' }
  s.guardians.g2 = { type: 'luna', displayName: 'Velora' }
  dedupeGuardianNames(s)
  expect(new Set(Object.entries(s.guardians).map(([id, p]) => guardianView(id, p).name.toLowerCase())).size).toBe(13)
})
