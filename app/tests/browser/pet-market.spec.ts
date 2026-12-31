// The Pet Supplies Market in the Enchanted Atelier: pictures on shelves, two-tap buying, favorites, and the
// Sanctuary's care panel opening it.
import { test, expect, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import { CARE_CATALOG } from '../../src/core/guardian-care'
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
}
async function read(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ owner, dbName, storeName }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      try {
        return await new Promise<Workspace>((resolve, reject) => {
          const q = db.transaction(storeName, 'readonly').objectStore(storeName).get(owner)
          q.onsuccess = () => resolve(q.result)
          q.onerror = () => reject(q.error)
        })
      } finally {
        db.close()
      }
    },
    { owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
  )
}
function fixture() {
  const w = newWorkspace(owner, '2026-12-30T00:00:00Z')
  w.state.rewards.crystals = 40
  w.state.guardians = { v: { type: 'luna', name: 'Velora', bond: 5, studyXP: 10 } } as never
  w.state.sanctuary.activeGuardianId = 'v'
  return w
}
for (const width of [390, 1366])
  test('Pet Supplies Market sells care supplies with pictures ' + width, async ({ page }, info) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/atelier')
    await seed(page, fixture())
    await page.reload()
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Pet Supplies Market' })
      .click()
    const market = page.getByRole('region', { name: 'Pet Supplies Market' })
    await expect(market.getByTestId('market-crystals')).toHaveText('40')
    // every supply on the Everything shelf, each with a loaded picture
    await expect(market.locator('[data-ware]')).toHaveCount(CARE_CATALOG.length)
    for (const img of await market.locator('.ware-art img').all()) {
      await img.scrollIntoViewIfNeeded()
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
    }
    // Velora's favorite is in the spotlight and marked on its card
    await expect(market.getByRole('article', { name: 'Favorite of Velora' })).toContainText('Velvet Moon Cushion')
    await expect(market.getByRole('article', { name: 'Velvet Moon Cushion' })).toContainText("Velora's favorite")
    // two taps to buy meals
    const meals = market.getByRole('article', { name: 'Moonberry Familiar Meals' })
    await meals.getByRole('button', { name: 'Buy · 6 ✦' }).click()
    expect((await read(page)).state.rewards.crystals).toBe(40)
    await meals.getByRole('button', { name: 'Confirm 6 ✦' }).click()
    await expect(market.getByTestId('market-crystals')).toHaveText('34')
    await expect(meals).toContainText('you have 3')
    await expect(market.locator('.m-notice')).toContainText('3 Moonberry Familiar Meals added for 6 crystals.')
    const saved = await read(page)
    expect(saved.state.rewards.crystals).toBe(34)
    expect((saved.state.sanctuary.careInventory as Record<string, number>)['moonberry-meal']).toBe(3)
    // feed Velora from the market: same care action as the Sanctuary, one meal used
    const bondBefore = Number((saved.state.guardians.v as { bond: number }).bond)
    await meals.getByRole('button', { name: 'Feed Velora' }).click()
    await expect(market.getByRole('region', { name: 'Play corner with Velora' }).getByRole('status')).toContainText(
      'Velora happily finishes a Moonberry meal',
    )
    await expect(meals).toContainText('you have 2')
    const fed = await read(page)
    expect((fed.state.sanctuary.careInventory as Record<string, number>)['moonberry-meal']).toBe(2)
    expect(Number((fed.state.guardians.v as { bond: number }).bond)).toBe(bondBefore + 3)
    expect(fed.state.rewards.crystals).toBe(34)
    // tap Velora to pet her
    await market.getByRole('button', { name: 'Pet Velora' }).click()
    await expect(market.getByRole('region', { name: 'Play corner with Velora' }).getByRole('status')).toContainText(
      'Velora melts into the attention',
    )
    await expect(market.getByTestId('play-corner')).toHaveAttribute('data-scene', 'affection')
    // shelves filter; a toy once bought shows as owned
    await market.getByRole('tab', { name: 'Toys' }).click()
    await expect(market.locator('[data-ware="moonberry-meal"]')).toHaveCount(0)
    const ball = market.getByRole('article', { name: 'Sunburst Ball' })
    await ball.getByRole('button', { name: 'Buy · 18 ✦' }).click()
    await ball.getByRole('button', { name: 'Confirm 18 ✦' }).click()
    await expect(ball.getByText('Owned ✓')).toBeVisible()
    await expect(market.getByTestId('market-crystals')).toHaveText('16')
    // play with the new toy right here: Velora plays in the corner
    const corner = market.getByRole('region', { name: 'Play corner with Velora' })
    await ball.getByRole('button', { name: 'Play with Velora' }).click()
    await expect(corner.getByTestId('play-corner')).toHaveAttribute('data-scene', 'play')
    await expect(corner.getByRole('status')).toContainText('Velora plays with Sunburst Ball.')
    await expect(corner.locator('.pal-img')).toHaveAttribute('src', /motion\/velora\/[a-z-]+\/play\.webp$/)
    await expect(corner.locator('.prop.play')).toHaveAttribute('src', /gold-ball\.webp$/)
    // too expensive: the button says how many more crystals are needed
    await expect(market.getByRole('article', { name: 'Rune Puzzle' }).getByRole('button')).toHaveText('Need 6 more')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const shot = info.outputPath('pet-corner-' + width + '.png')
    await corner.screenshot({ path: shot })
    await info.attach('corner ' + width, { path: shot, contentType: 'image/png' })
    await market.getByRole('tab', { name: 'Everything' }).click()
    const file = info.outputPath('pet-market-' + width + '.png')
    await market.screenshot({ path: file })
    await info.attach('market ' + width, { path: file, contentType: 'image/png' })
  })

test('the Sanctuary care panel opens the Pet Supplies Market', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto('/#/sanctuary')
  await seed(page, fixture())
  await page.reload()
  const care = page.getByRole('region', { name: 'Care for Velora' })
  await care.getByRole('link', { name: 'Visit the Pet Supplies Market' }).click()
  await expect(page.getByRole('region', { name: 'Pet Supplies Market' })).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: 'Enchanted Atelier' }).getByRole('button', { name: 'Pet Supplies Market' }),
  ).toHaveAttribute('aria-current', 'page')
})
