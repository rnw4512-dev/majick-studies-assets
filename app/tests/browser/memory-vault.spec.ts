import { test, expect, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import { questions } from '../../src/core/d669-content'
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
// A missed question becomes a due Memory Vault card; reviewing it moves it up a box until its next review.
for (const width of [390, 1366])
  test('Memory Vault reviews a missed question ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/journal')
    await expect(page.getByRole('region', { name: "Scholar's Grimoire" })).toBeVisible()
    const q = questions.find(x => x.options.length === 4)!,
      w = newWorkspace(owner, '2026-12-08T00:00:00Z')
    w.state.progress.d669StudyV1 = {
      section: 0,
      lesson: 0,
      topic: 0,
      session: null,
      attempts: [
        {
          question: q.id,
          chosen: q.options.find(o => o !== q.answer)!,
          correct: false,
          mode: 'independent',
          at: '2026-12-07T15:00:00Z',
        },
      ],
    } as never
    await seed(page, w)
    const g = page.getByRole('region', { name: "Scholar's Grimoire" })
    await g.getByRole('button', { name: 'Memory Vault' }).click()
    const v = g.getByRole('region', { name: 'Memory Vault' }) // The miss itself plus one practice question from its weak topic.
    await expect(v.getByText(/^2 due now · 2 cards/)).toBeVisible()
    await expect(v.getByRole('heading', { name: q.prompt })).toBeVisible()
    await v.getByRole('button', { name: q.answer, exact: true }).click()
    await expect(v.getByRole('heading', { name: /Correct — memory strengthened/ })).toBeVisible()
    await expect(v.getByText(/Saved · Box 2/)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `/tmp/shots/vault-${width}.png` })
    await v.getByRole('button', { name: 'Next memory' }).click()
    await expect(v.getByRole('heading', { name: q.prompt })).toHaveCount(0)
    // Answering the miss correctly clears its weak topic, so the reviewed card rests in box 2 and nothing else is due.
    await page.reload()
    await g.getByRole('button', { name: 'Memory Vault' }).click()
    await expect(v.getByText(/^0 due now · 1 cards/)).toBeVisible()
    await expect(v.getByRole('heading', { name: 'All caught up!' })).toBeVisible()
  })
