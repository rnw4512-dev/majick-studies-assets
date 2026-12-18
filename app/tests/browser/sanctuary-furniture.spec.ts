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
const pos = async (page: Page, piece: string) =>
  page
    .locator(`[data-furniture-layer] img[data-piece="${piece}"]`)
    .evaluate(e => ({ x: parseFloat((e as HTMLElement).style.left), y: parseFloat((e as HTMLElement).style.top) }))
// Owner request (2026-12-12): place furniture in the Sanctuary and move it anywhere; the layout is saved.
for (const width of [390, 1366])
  test('places, drags and saves Sanctuary furniture ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('region', { name: 'Celestial egg conjuring' })).toBeVisible()
    const w = newWorkspace(owner, '2026-12-12T00:00:00Z')
    w.state.guardians = { v: { type: 'luna', name: 'Velora', bond: 5 } } as never
    await seed(page, w)
    const panel = page.getByRole('region', { name: 'Arrange your Sanctuary' })
    await expect(panel).toBeVisible()
    const rewards = await page.locator('.preview-label').textContent()
    await panel.getByRole('button', { name: 'Add Canopy bed' }).click()
    await panel.getByRole('button', { name: 'Add Yarn ball' }).click()
    const bed = page.locator('[data-furniture-layer] img[data-piece="canopy-bed"]')
    await expect(bed).toBeVisible()
    await expect(panel.getByRole('button', { name: 'Done arranging' })).toHaveAttribute('aria-pressed', 'true')
    // drag the bed in the room picture
    await bed.scrollIntoViewIfNeeded()
    const before = await pos(page, 'canopy-bed')
    const box = (await bed.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height * 0.7 - 25, { steps: 8 })
    await page.mouse.up()
    await expect.poll(async () => (await pos(page, 'canopy-bed')).x).toBeGreaterThan(before.x + 30)
    // keyboard-friendly buttons move the chosen piece too
    await panel
      .getByRole('button', { name: /Canopy bed/ })
      .first()
      .click()
    const dragged = await pos(page, 'canopy-bed')
    await panel.getByRole('button', { name: 'Move right' }).click()
    await expect.poll(async () => (await pos(page, 'canopy-bed')).x).toBeGreaterThan(dragged.x)
    await panel.getByRole('button', { name: 'Bigger' }).click()
    const moved = await pos(page, 'canopy-bed')
    await page.locator('.room-stage').screenshot({ path: `/tmp/shots/furniture-${width}.png` })
    // saved: still there after a reload, and rewards did not change
    await page.reload()
    await expect(bed).toBeVisible()
    const after = await pos(page, 'canopy-bed')
    expect(Math.abs(after.x - moved.x)).toBeLessThan(2)
    expect(Math.abs(after.y - moved.y)).toBeLessThan(2)
    await expect(page.locator('[data-furniture-layer] img[data-piece="yarn-ball"]')).toBeVisible()
    expect(await page.locator('.preview-label').textContent()).toBe(rewards)
    // put a piece away
    await panel
      .getByRole('button', { name: /Yarn ball/ })
      .first()
      .click()
    await panel.getByRole('button', { name: 'Put away' }).click()
    await expect(page.locator('[data-furniture-layer] img[data-piece="yarn-ball"]')).toHaveCount(0)
  })
