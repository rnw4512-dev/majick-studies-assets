import { expect, test } from '@playwright/test'
import { questions } from '../../src/core/d669-content'
for (const width of [390, 820, 1366])
  test('Library question first and keyboard checkpoint ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 })
    await page.goto('/#/study')
    await expect(page.getByRole('link', { name: 'The Whispering Library' })).toBeVisible()
    await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('aetheria-next-workspaces-v1', 1)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('workspaces', 'readwrite'),
          store = tx.objectStore('workspaces'),
          req = store.get('aetheria-local-scholar')
        req.onsuccess = () => {
          const w = req.result
          w.state.rewards.xp = 1600
          w.state.guardians.luna = { type: 'luna', name: 'Velora' }
          store.put(w, w.owner)
        }
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      db.close()
    })
    await page.goto('/#/study/story')
    await page.reload()
    await page.getByRole('button', { name: 'Begin chapter 1', exact: true }).click()
    const card = page.locator('.game-card'),
      heading = card.getByRole('heading', { level: 2 })
    await expect(heading).toBeInViewport()
    await expect(card.getByTestId('game-guardian')).toBeVisible()
    const prompt = await heading.innerText(),
      q = questions.find(q => q.prompt === prompt)!
    const options = await card.locator('.game-options button').allTextContents()
    await page.reload()
    await expect(card.locator('.game-options button')).toHaveText(options)
    await page.keyboard.press('1')
    await expect(card.getByText(q.why, { exact: true })).toBeVisible()
    await expect(card.getByRole('button', { name: 'Next question' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(card.getByText('Question 2 / 9')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
