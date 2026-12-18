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
// and goes to a care station after care from the care panel.
test('Guardians follow their own routines and visit care stations', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1366, height: 900 })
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
  w.state.sanctuary.careOwned = ['sunburst-ball'] as never
  await seed(page, w)
  const walker = (id: string) => page.locator(`.habitat .walker[data-guardian-id="${id}"]`)
  // The care corner (empty food bowl, water bowl, moon rug) rests in the painting between visits.
  for (const prop of ['bowl-empty', 'bowl-water', 'rug'])
    await expect(page.locator(`.habitat img.home[data-care-prop="${prop}"]`)).toBeVisible()
  await expect(walker('v')).toHaveAttribute('data-routine', 'velora')
  await expect(walker('s')).toHaveAttribute('data-routine', 'solara')
  await expect(walker('c')).toHaveAttribute('data-routine', 'cascade')
  // Over one minute each Guardian shows its own pattern; Solara plays with her own Sunburst Ball, others with the ribbon.
  const seen: Record<string, Set<string>> = { v: new Set(), s: new Set(), c: new Set() }
  let sunball = false,
    bed = false
  for (let i = 0; i < 60; i++) {
    await page.clock.runFor(1000)
    for (const id of ['v', 's', 'c']) seen[id].add(String(await walker(id).getAttribute('data-action')))
    if (await walker('s').locator('[data-toy]').count())
      sunball ||= (await walker('s').locator('[data-toy]').textContent()) === '☀'
    bed ||= (await page.locator('.habitat [data-bed]').count()) > 0
  }
  for (const id of ['v', 's', 'c']) expect(seen[id].size, id).toBeGreaterThanOrEqual(3)
  expect(sunball).toBe(true)
  expect(bed).toBe(true)
  // Care from the panel sends Solara to the play rug for a visit, then back to her routine.
  await page.getByRole('region', { name: 'Care for Solara' }).getByRole('button', { name: /^Play/ }).click()
  await expect(walker('s')).toHaveAttribute('data-visit', 'play')
  await expect(walker('s')).toHaveClass(/visiting/)
  await expect(walker('s').locator('[data-toy]')).toHaveText('☀')
  await page.waitForTimeout(1500)
  await page.locator('.room-stage').screenshot({ path: '/tmp/shots/routines-visit.png' })
  await page.clock.runFor(9000)
  await expect(walker('s')).not.toHaveAttribute('data-visit', 'play')
  await expect(walker('s')).not.toHaveClass(/visiting/)
  // Bathe: Solara sits in the bubble basin, bubbles rise, then the towel; the rug leaves the corner while in use.
  const care = page.getByRole('region', { name: 'Care for Solara' })
  await care.getByRole('button', { name: /^Bathe/ }).click()
  await expect(care.getByRole('status')).toContainText('bubbly moon basin')
  await expect(walker('s')).toHaveAttribute('data-react', 'bathe')
  await expect(page.locator('.habitat img.station[data-care-prop="bath-basin"]')).toBeVisible()
  await expect(walker('s').locator('[data-bubbles] i')).toHaveCount(5)
  await expect(walker('s').locator('[data-tool="towel"]')).toHaveCount(1)
  await page.waitForTimeout(1200)
  await page.locator('.room-stage').screenshot({ path: '/tmp/shots/care-bathe.png' })
  // Water: Solara drinks at the water bowl, which moves to her and leaves the corner.
  await page.clock.runFor(9000)
  await care.getByRole('button', { name: /^Water/ }).click()
  await expect(walker('s')).toHaveAttribute('data-react', 'drink')
  await expect(page.locator('.habitat .station[data-care-prop="bowl-water"]')).toBeVisible()
  await expect(page.locator('.habitat img.home[data-care-prop="bowl-water"]')).toHaveCount(0)
  // One Guardian walks up to the corner bowl: it fills, is drunk down, and stays as the corner bowl afterwards.
  await expect(page.locator('.habitat .station[data-care-prop="bowl-water"]')).toHaveClass(/corner/)
  await expect(page.locator('.habitat .station[data-care-prop="bowl-water"] [data-fill]')).toHaveCount(1)
  await page.waitForTimeout(1200)
  await page.locator('.room-stage').screenshot({ path: '/tmp/shots/care-water.png' })
  // Affection shows the painted hearts.
  await page.clock.runFor(9000)
  await care.getByRole('button', { name: /^Affection/ }).click()
  await expect(walker('s').locator('[data-hearts]')).toBeVisible()
})
