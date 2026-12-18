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
// The whole bonded roster lives in the Sanctuary painting, and ten fragments conjure one focused mystery egg, once.
for (const width of [390, 1366])
  test('Sanctuary roster walks and fragments conjure one egg ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('region', { name: 'Celestial egg conjuring' })).toBeVisible()
    const w = newWorkspace(owner, '2026-12-07T00:00:00Z')
    w.state.rewards.fragments = 12
    for (const [id, type, name] of [
      ['g1', 'luna', 'Velora'],
      ['g2', 'ember', 'Cinder'],
      ['g3', 'prism', 'Facet'],
    ])
      w.state.guardians[id] = { type, name, bond: 5, studyXP: 20 }
    await seed(page, w)
    const conj = page.getByRole('region', { name: 'Celestial egg conjuring' })
    await expect(conj.getByText('12 fragments available · 10 per egg')).toBeVisible()
    await expect(page.locator('.habitat .walker')).toHaveCount(3)
    for (const box of await page.locator('.habitat .walker').evaluateAll(es =>
      es.map(e => {
        const r = e.getBoundingClientRect()
        return { w: r.width, l: r.left, r: r.right }
      }),
    ))
      expect(box.w).toBeGreaterThan(10)
    await page.locator('.room-stage').screenshot({ path: `/tmp/shots/habitat-${width}.png` })
    page.once('dialog', d => void d.accept())
    await conj.getByRole('button', { name: 'Conjure mystery egg · 10 fragments' }).click()
    await expect(conj.getByText('2 fragments available · 10 per egg')).toBeVisible()
    await expect(conj.getByRole('button', { name: 'Conjure mystery egg · 10 fragments' })).toBeDisabled()
    await expect(page.getByText('0 / 28 moonlight')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
