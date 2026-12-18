import { expect, it, vi } from 'vitest'
import { newWorkspace, type JsonObject } from '../src/core/workspace'
import { MemoryBackend, LocalWorkspaceStore } from '../src/core/local-workspace'
import { exportBackup, parseBackup, restoreBackup } from '../src/core/workspace-backup'
import { hueDistance, resolveGuardianType, normalizeGuardianIdentities } from '../src/core/guardian-identity'
const at = '2026-12-05T00:00:00Z',
  owner = 'test'
function fixture() {
  const w = newWorkspace(owner, at),
    s = w.state
  const pets = Array.from({ length: 11 }, (_, i) => ({
    id: 'pet-' + i,
    type: i < 5 ? 'luna' : ['vesper', 'ember', 'nova', 'mallow', 'briar', 'zephyr'][i - 5],
    displayName: i < 2 || i === 4 ? 'Velora' : i === 2 || i === 3 ? 'Moonbeam' : 'Guardian ' + i,
    ...(i === 2 || i === 3 ? { customName: 'Moonbeam' } : {}),
    hue: i < 5 ? 24 : 0,
    bond: i + 7,
    level: 3,
    studyXP: 80 + i,
    familiar: { seenStage: 'Apprentice' },
    ...(i === 4 ? { accent: '#abcdef', personality: 'gentle, curious' } : {}),
  }))
  s.guardians = Object.fromEntries(pets.map(p => [p.id, p]))
  s.extensions.legacyImportV1 = { fields: { legacy: { pets: structuredClone(pets) } } }
  s.eggs = {
    a: { type: 'Moon Cat', progress: 30, goal: 30 },
    b: { canon: 'cascade', progress: 7, goal: 30 },
    c: { species: 'unknown legacy', progress: 5, goal: 30 },
  }
  s.rewards = { xp: 480, crystals: 31, chests: 2, fragments: 7, receipts: { one: true } }
  return w
}
it('retains the exact original before one-time migration and preserves all progression', async () => {
  const old = fixture(),
    backend = new MemoryBackend()
  await backend.compareAndSwap(owner, null, old)
  const store = new LocalWorkspaceStore(backend, owner, () => at),
    retained: string[] = []
  const next = await store.initialize(async text => {
    expect(await store.read()).toEqual(old)
    retained.push(text)
  })
  expect(retained).toHaveLength(1)
  expect(JSON.parse(retained[0]).workspace).toEqual(old)
  expect(next.state.rewards).toEqual(old.state.rewards)
  expect(next.state.eggs).toEqual(old.state.eggs)
  expect(Object.keys(next.state.guardians)).toEqual(Object.keys(old.state.guardians))
  const pets = Object.values(next.state.guardians) as JsonObject[]
  for (const [i, p] of pets.entries()) {
    const prior = old.state.guardians[String(p.id)] as JsonObject
    for (const key of ['studyXP', 'bond', 'level', 'familiar']) expect(p[key]).toEqual(prior[key])
    if (i < 5)
      for (const other of pets.slice(0, i))
        expect(hueDistance(Number(p.hue), Number(other.hue))).toBeGreaterThanOrEqual(40)
  }
  expect(pets[0].hue).toBe(24)
  expect(pets[0].displayName).toBe('Velora')
  expect(pets[1].displayName).not.toBe('Velora')
  expect(pets[2].displayName).toBe('Moonbeam')
  expect(pets[3].displayName).toBe('Moonbeam II')
  expect(pets[3].customName).toBe('Moonbeam II')
  expect(new Set([pets[0].displayName, pets[1].displayName, pets[4].displayName]).size).toBe(3)
  expect(pets[4]).toMatchObject({ accent: '#abcdef', personality: 'gentle, curious' })
  expect(resolveGuardianType(next.state.eggs.a as JsonObject)).toBe('luna')
  expect(resolveGuardianType(next.state.eggs.b as JsonObject)).toBe('ember')
  expect(resolveGuardianType(next.state.eggs.c as JsonObject)).toBeUndefined()
  expect(
    await store.initialize(async () => {
      throw Error('must not run twice')
    }),
  ).toEqual(next)
  const portable = exportBackup(next, at)
  expect(parseBackup(portable, owner).state).toEqual(next.state)
  const restored = await restoreBackup(store, owner, portable, next.localRevision, async () => {})
  expect(restored.state).toEqual(next.state)
})
it('retention failure leaves original workspace untouched', async () => {
  const old = fixture(),
    backend = new MemoryBackend()
  await backend.compareAndSwap(owner, null, old)
  const store = new LocalWorkspaceStore(backend, owner, () => at)
  const retain = vi.fn(async () => {
    throw Error('vault quota')
  })
  expect(await store.initialize(retain)).toEqual(old)
  expect(retain).toHaveBeenCalledOnce()
  expect(await store.read()).toEqual(old)
  expect(store.migrationNotice).toContain('Guardian update postponed')
  expect((await store.read())?.state.extensions.guardianIdentityMigration).toBeUndefined()
  const working = vi.fn(async () => {})
  const migrated = await store.initialize(working)
  expect(working).toHaveBeenCalledOnce()
  expect(migrated.state.extensions.guardianIdentityMigration).toBe(3)
  expect(store.migrationNotice).toBe('')
})

it('missing retention skips migration and later initialization fills new partial identities', async () => {
  const old = fixture(),
    backend = new MemoryBackend()
  await backend.compareAndSwap(owner, null, old)
  const store = new LocalWorkspaceStore(backend, owner, () => at)
  expect(await store.initialize()).toEqual(old)
  expect(await store.read()).toEqual(old)
  expect(store.migrationNotice).toContain('postponed')
  const migrated = await store.initialize(async () => {}),
    raw = structuredClone(migrated)
  raw.localRevision++
  raw.state.guardians.late = { type: 'rook', accent: '#abcdef', studyXP: 12 }
  await backend.compareAndSwap(owner, migrated.localRevision, raw)
  const filled = await store.initialize()
  expect(filled.state.guardians.late).toMatchObject({
    displayName: 'Rook',
    accent: '#abcdef',
    studyXP: 12,
    variantKey: 'rook:0',
  })
  expect(filled.state.extensions.guardianIdentityMigration).toBe(3)
})

it('marker two upgrades once behind a new recovery copy and restore dedupes even a marker-three backup', async () => {
  const old = fixture()
  normalizeGuardianIdentities(old.state)
  old.state.extensions.guardianIdentityMigration = 2
  const backend = new MemoryBackend()
  await backend.compareAndSwap(owner, null, old)
  const store = new LocalWorkspaceStore(backend, owner, () => at)
  const retain = vi.fn(async (text: string) => {
    expect(JSON.parse(text).workspace).toEqual(old)
  })
  const next = await store.initialize(retain)
  expect(retain).toHaveBeenCalledOnce()
  expect(next.state.extensions.guardianIdentityMigration).toBe(3)
  expect(await store.initialize(retain)).toEqual(next)
  expect(retain).toHaveBeenCalledOnce()
  const dirty = structuredClone(next),
    p = dirty.state.guardians['pet-3'] as JsonObject
  p.displayName = ' Moonbeam '
  p.customName = 'Moonbeam'
  p.individualName = 'Moonbeam'
  const restored = await restoreBackup(store, owner, exportBackup(dirty, at), next.localRevision, async () => {})
  expect((restored.state.guardians['pet-3'] as JsonObject).displayName).toBe('Moonbeam II')
  expect(restored.state.rewards).toEqual(old.state.rewards)
  expect(restored.state.eggs).toEqual(old.state.eggs)
})
