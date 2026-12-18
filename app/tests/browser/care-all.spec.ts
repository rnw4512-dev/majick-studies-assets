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
// Each Guardian follows its own routine in the Sanctuary painting, bats its owned favorite toy, naps on a bed,
// Care for all Guardians at once (owner request): one tap bathes, feeds or pets every Guardian, and they line up
// side by side at their own bowls or basins in the painting.
for (const width of [390, 1366])
  test('cares for all Guardians at once ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.clock.install({ time: new Date('2026-12-09T15:00:00Z') })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('region', { name: 'Celestial egg conjuring' })).toBeVisible()
    const w = newWorkspace(owner, '2026-12-09T00:00:00Z')
    w.state.guardians = {
      v: { type: 'luna', name: 'Velora', bond: 5 },
      s: { type: 'solara', name: 'Solara', bond: 5 },
      c: { type: 'ember', name: 'Cascade', bond: 5 },
    } as never
    w.state.sanctuary.activeGuardianId = 's'
    w.state.sanctuary.careInventory = { 'moonberry-meal': 2 } as never
    await seed(page, w)
    await page
      .getByRole('group', { name: 'Who to care for' })
      .getByRole('button', { name: 'All Guardians (3)' })
      .click()
    const care = page.getByRole('region', { name: 'Care for all Guardians' })
    await expect(care).toBeVisible()
    await expect(care.getByRole('listitem')).toHaveCount(3)
    await care.getByRole('button', { name: /^Bathe/ }).click()
    await expect(care.getByRole('status')).toHaveText(/All 3 Guardians splashed/)
    const walkers = page.locator('.habitat .walker[data-react="bathe"]')
    await expect(walkers).toHaveCount(3)
    await expect(page.locator('.habitat img.station[data-care-prop="bath-basin"]')).toHaveCount(3)
    const xs = await walkers.evaluateAll(els => els.map(e => Math.round(parseFloat((e as HTMLElement).style.left))))
    expect(new Set(xs).size).toBe(3)
    await page.waitForTimeout(1500)
    await page.locator('.room-stage').screenshot({ path: `/tmp/shots/care-all-bathe-${width}.png` })
    // Two meals for three Guardians: the two hungriest eat, the third waits; nothing is lost.
    await page.clock.runFor(9000)
    await care.getByRole('button', { name: /^Feed\s*2 meals for 3/ }).click()
    await expect(care.getByRole('status')).toContainText('will have to wait')
    await expect(page.locator('.habitat .walker[data-react="eat"]')).toHaveCount(2)
    // Each fed Guardian gets its own bowl that fills, empties and fades away.
    const bowls = page.locator('.habitat .station.bowl.group[data-care-prop="bowl-food"]')
    await expect(bowls).toHaveCount(2)
    await expect(bowls.locator('[data-fill]')).toHaveCount(2)
    await page.clock.runFor(1500)
    await page.waitForTimeout(1500)
    await page.locator('.room-stage').screenshot({ path: `/tmp/shots/care-all-feed-${width}.png` })
    await expect(care.getByRole('button', { name: /^Feed\s*0 meals/ })).toBeDisabled()
    // Back to one Guardian: the single-Guardian panel returns.
    await page.getByRole('group', { name: 'Who to care for' }).getByRole('button', { name: 'Solara' }).click()
    await expect(page.getByRole('region', { name: 'Care for Solara' })).toBeVisible()
  })
