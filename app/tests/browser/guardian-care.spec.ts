import { test, expect, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
const owner = 'aetheria-local-scholar'
async function seed(page: Page, w: Workspace) {
  await page.evaluate(
    async ({ json, owner, dbName, storeName }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).put(JSON.parse(json), owner)
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      db.close()
    },
    { json: JSON.stringify(w), owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
  )
  await page.reload()
}
// Restored Guardian care: needs, Boutique purchases with crystals, feeding, treats carried over from the original app.
for (const width of [390, 1366])
  test('Guardian care panel feeds, treats and shops ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('region', { name: 'Celestial egg conjuring' })).toBeVisible()
    const w = newWorkspace(owner, '2026-12-09T00:00:00Z')
    w.state.rewards.crystals = 20
    w.state.guardians = { v: { type: 'luna', name: 'Velora', bond: 5, studyXP: 10 } } as never
    w.state.sanctuary.activeGuardianId = 'v'
    w.state.extensions.legacyImportV1 = {
      fields: {
        majickAccount: {
          guardianInventory: { 'starlight-treat': 2 },
          guardianCare: { guardians: { v: { hunger: 40 } } },
        },
      },
    } as never
    await seed(page, w)
    const care = page.getByRole('region', { name: 'Care for Velora' })
    await expect(care).toBeVisible()
    await expect(care.getByRole('meter', { name: 'Food 40 of 100' })).toBeVisible()
    await expect(care.getByRole('button', { name: /^Feed/ })).toBeDisabled()
    await expect(care.getByRole('button', { name: /^Give a treat\s*2 treats/ })).toBeEnabled()
    await expect(care.getByText(/Favorite: Velvet Moon Cushion/)).toBeVisible()
    await care.getByText(/Moon Crystal Boutique · 20 crystals/).click()
    await care.getByRole('listitem').filter({ hasText: 'Moonberry Familiar Meals' }).getByRole('button').click()
    await expect(care.getByRole('status').filter({ hasText: 'Moonberry Familiar Meals acquired!' })).toBeVisible()
    await expect(care.getByText(/Moon Crystal Boutique · 14 crystals/)).toBeVisible()
    await care.getByRole('button', { name: /^Feed\s*3 meals/ }).click()
    await expect(care.getByRole('status').filter({ hasText: 'Velora happily finishes a Moonberry meal' })).toBeVisible()
    await expect(care.getByRole('meter', { name: 'Food 74 of 100' })).toBeVisible()
    await care.getByRole('button', { name: /^Affection/ }).click()
    await expect(care.getByRole('status').filter({ hasText: 'melts into the attention' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await care.screenshot({ path: `/tmp/shots/care-${width}.png` })
    await page.reload()
    await expect(
      page.getByRole('region', { name: 'Care for Velora' }).getByRole('meter', { name: 'Food 74 of 100' }),
    ).toBeVisible()
  })
