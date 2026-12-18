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
// Bramble's Reward Ledger reports real reward progress on the home page and never changes the save.
for (const width of [390, 1366])
  test('Reward Ledger shows real progress on the home page ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    // A first visit to home creates no storage and shows no ledger; once a save exists, the ledger appears.
    await page.goto('/#/home')
    await expect(page.getByTestId('reward-ledger')).toHaveCount(0)
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('region', { name: 'Celestial egg conjuring' })).toBeVisible()
    await page.goto('/#/home')
    const w = newWorkspace(owner, '2026-12-08T00:00:00Z')
    w.state.rewards.fragments = 11
    w.state.rewards.chests = 2
    for (let i = 0; i < 13; i++) w.state.rewards.receipts['d669:fragment-evidence:q' + i] = true
    w.state.progress.eggFragmentStudyV1 = { pending: 3 }
    w.state.eggs.e1 = { id: 'e1', type: 'luna', progress: 5, goal: 28 }
    w.state.sanctuary.focusEggId = 'e1'
    await seed(page, w)
    const l = page.getByTestId('reward-ledger')
    for (const t of ['3 / 5', '11 / 10', '3 / 10', '5 / 28'])
      await expect(l.getByText(t, { exact: true })).toBeVisible()
    await expect(l.getByText('You have enough fragments to conjure a mystery egg. Visit the Sanctuary!')).toBeVisible()
    await expect(l.getByRole('link', { name: 'Go to the Sanctuary' })).toBeVisible()
    await expect(l.getByRole('link', { name: 'Open chests in the Vault' })).toBeVisible()
    await expect(l.getByRole('img', { name: 'Bramble the sprite, your progress guide' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await l.screenshot({ path: `/tmp/shots/ledger-${width}.png` })
    const saved = (await page.evaluate(
      async ({ owner, dbName, storeName }) => {
        const db = await new Promise<IDBDatabase>(r => {
          const q = indexedDB.open(dbName)
          q.onsuccess = () => r(q.result)
        })
        return await new Promise(r => {
          const q = db.transaction(storeName).objectStore(storeName).get(owner)
          q.onsuccess = () => r(q.result)
        })
      },
      { owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
    )) as Workspace
    expect(saved.state.rewards).toEqual(w.state.rewards)
  })
test('compact ledger appears after independent answers, not guided ones', async ({ page }) => {
  test.setTimeout(90000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section 1', exact: false }).click()
  await page.getByLabel('Practice mode').selectOption('independent')
  await page.getByRole('button', { name: 'Quick 10' }).click()
  await page.locator('.d669-paper .d669-answers button').first().click()
  await expect(page.locator('.d669-feedback').getByTestId('reward-ledger')).toBeVisible()
  await expect(page.locator('.d669-feedback').getByText(/^\d \/ 5$/)).toBeVisible()
})
