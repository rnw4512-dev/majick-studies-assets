import { expect, test, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import {
  normalizeGuardianIdentities,
  migrateGuardianIdentities,
  dedupeGuardianNames,
} from '../../src/core/guardian-identity'
import { TREASURES, itemPrice } from '../../src/core/treasury'
import { setMotion } from './motion-helper'
const owner = 'aetheria-local-scholar'
async function seed(page: Page, w: Workspace) {
  await page.evaluate(
    async ({ json, dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => res(r.result)
        r.onerror = () => rej(r.error)
      })
      await new Promise<void>((res, rej) => {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).put(JSON.parse(json), owner)
        tx.oncomplete = () => res()
        tx.onabort = () => rej(tx.error)
      })
      db.close()
    },
    { json: JSON.stringify(w), dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}
async function read(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => res(r.result)
        r.onerror = () => rej(r.error)
      })
      try {
        return await new Promise<Workspace>((res, rej) => {
          const q = db.transaction(storeName, 'readonly').objectStore(storeName).get(owner)
          q.onsuccess = () => res(q.result)
          q.onerror = () => rej(q.error)
        })
      } finally {
        db.close()
      }
    },
    { dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}
function fixture(crystals: number, chests = 0) {
  const w = newWorkspace(owner, '2026-12-06T00:00:00Z')
  w.state.guardians.g = { type: 'luna', displayName: 'Velora', bond: 17, studyXP: 120 }
  w.state.sanctuary.activeGuardianId = 'g'
  w.state.rewards.crystals = crystals
  w.state.rewards.chests = chests
  normalizeGuardianIdentities(w.state)
  migrateGuardianIdentities(w.state)
  dedupeGuardianNames(w.state)
  return w
}
const owned = (w: Workspace) =>
  Object.keys((w.state.inventory.treasuryV1 as { owned?: Record<string, true> } | undefined)?.owned ?? {})
async function atelierTab(page: Page, name: string) {
  await page.goto('/#/atelier')
  await page.reload()
  await page.getByRole('navigation', { name: 'Enchanted Atelier' }).getByRole('button', { name }).click()
}
const item = TREASURES.filter(t => t.kind === 'accessory').sort(
  (a, b) => itemPrice(a.id) - itemPrice(b.id) || a.name.localeCompare(b.name),
)[0]
for (const width of [390, 1366])
  test.describe('Magic Vault ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
    })
    test('buying takes two taps, spends crystals and the Guardian can wear it ' + width, async ({ page }) => {
      await seed(page, fixture(40))
      await atelierTab(page, 'Magic Vault')
      await setMotion(page, 'on')
      const vault = page.getByRole('region', { name: 'Magic Vault' })
      await expect(vault.getByTestId('crystal-balance')).toHaveText('40')
      const card = vault.getByRole('article', { name: item.name }),
        price = itemPrice(item.id)
      await card.getByRole('button', { name: 'Buy · ' + price + ' ✦' }).click()
      expect(owned(await read(page))).toEqual([])
      await card.getByRole('button', { name: 'Confirm ' + price + ' ✦' }).click()
      await expect(card.getByText('Owned ✓')).toBeVisible()
      await expect(vault.getByTestId('crystal-balance')).toHaveText(String(40 - price))
      const w = await read(page)
      expect(owned(w)).toEqual([item.id])
      expect(w.state.rewards.crystals).toBe(40 - price)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page
        .getByRole('navigation', { name: 'Enchanted Atelier' })
        .getByRole('button', { name: 'Wardrobe & Décor' })
        .click()
      const wardrobe = page.getByRole('region', { name: 'Wardrobe and Sanctuary décor' })
      await wardrobe.getByRole('button', { name: new RegExp(item.name.replace(/^(Aurelia|Solstice)’s /, '')) }).click()
      const detail = wardrobe.getByRole('group', { name: 'Selected: ' + item.name })
      await detail.getByRole('button', { name: 'Wear on Velora' }).click()
      await expect(wardrobe.locator(`[data-worn="${item.id}"]`)).toBeVisible()
      // Recolour (free): the canvas replaces the picture and carries the accessible name; the hidden <img> is removed from the tree.
      await detail.getByRole('button', { name: 'Ruby' }).click()
      await expect(detail.getByRole('button', { name: 'Ruby' })).toHaveAttribute('aria-pressed', 'true')
      await expect(detail.getByRole('img', { name: item.name + ' (recoloured)' })).toBeVisible()
      await expect(detail.locator('canvas')).toHaveCount(1)
      expect(await detail.locator('.d-art img').getAttribute('aria-hidden')).toBe('true')
      await detail.getByRole('button', { name: 'Match Velora' }).click()
      await expect(detail.getByRole('button', { name: 'Match Velora' })).toHaveAttribute('aria-pressed', 'true')
      const painted = await read(page)
      expect(painted.state.rewards.crystals).toBe(40 - price)
      expect(
        (painted.state.inventory.treasuryV1 as { colors: Record<string, { mode: string }> }).colors[item.id].mode,
      ).toBe('guardian')
      await page.goto('/#/sanctuary')
      await expect(page.locator(`.guardian-art [data-worn="${item.id}"]`)).toBeVisible()
      await expect(page.locator(`.guardian-art [data-worn="${item.id}"] [data-color-mode="guardian"]`)).toBeVisible()
    })
    test('a treasure chest reveals a new treasure ' + width, async ({ page }) => {
      await seed(page, fixture(0, 1))
      await atelierTab(page, 'Magic Vault')
      await setMotion(page, 'reduced')
      const vault = page.getByRole('region', { name: 'Magic Vault' })
      await vault.getByRole('tab', { name: /Treasure chests/ }).click()
      await expect(vault.getByRole('button', { name: 'Need 12 more' })).toBeDisabled()
      await vault.getByRole('button', { name: 'Open a chest ✦' }).click()
      await expect(vault.locator('.loot-item strong')).toBeVisible()
      const w = await read(page)
      expect(w.state.rewards.chests).toBe(0)
      expect(owned(w)).toHaveLength(1)
      expect(
        await vault.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
    })
    test('visiting the vault and wardrobe leaves the save untouched ' + width, async ({ page }) => {
      await seed(page, fixture(15))
      const before = await read(page)
      await atelierTab(page, 'Magic Vault')
      await expect(page.getByRole('region', { name: 'Magic Vault' })).toBeVisible()
      await page
        .getByRole('navigation', { name: 'Enchanted Atelier' })
        .getByRole('button', { name: 'Wardrobe & Décor' })
        .click()
      await expect(page.getByText('No accessories yet.')).toBeVisible()
      const after = await read(page)
      expect(after.localRevision).toBe(before.localRevision)
      expect(after.state).toEqual(before.state)
    })
  })
for (const width of [390, 1366])
  test('apology gift adds 3 chests and 5 fragments once ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/trials')
    await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
    const w = fixture(10, 1)
    w.state.rewards.fragments = 2
    await seed(page, w)
    await atelierTab(page, 'Magic Vault')
    const gift = page.getByRole('region', { name: 'Apology gift' })
    await gift.getByRole('button', { name: 'Collect gift ✦' }).click()
    await expect(page.getByRole('status')).toContainText('3 treasure chests and 5 egg fragments added')
    await expect(gift).toHaveCount(0)
    let saved = await read(page)
    expect(saved.state.rewards.chests).toBe(4)
    expect(saved.state.rewards.fragments).toBe(7)
    await atelierTab(page, 'Magic Vault')
    await expect(page.getByRole('region', { name: 'Apology gift' })).toHaveCount(0)
    saved = await read(page)
    expect(saved.state.rewards.chests).toBe(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
