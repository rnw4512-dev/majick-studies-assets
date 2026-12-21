import { expect, test, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import { startGame } from '../../src/core/games/session'
import { d670ApplicationCases, d670ApplicationConcepts } from '../../src/core/games/d670-realm-practice'

const owner = 'aetheria-local-scholar'
async function seed(page: Page, w: Workspace) {
  await page.evaluate(
    async ({ json, dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(dbName)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(storeName, 'readwrite')
          tx.objectStore(storeName).put(JSON.parse(json), owner)
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error)
        })
      } finally {
        db.close()
      }
    },
    { json: JSON.stringify(w), dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}

for (const width of [390, 1366]) {
  test(
    'classroom cases and concept sort teach reasoning without giving away the answer at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/#/games')
      await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D670')
      // Wait for the initialized workspace, not just the course selector, before seeding a fixture.
      await expect(page.getByRole('button', { name: 'Play Scholar Investigation' })).toBeVisible()
      const w = newWorkspace(owner, '2026-12-20T12:00:00Z')
      startGame(
        w.state,
        'd670-scholar-investigation',
        d670ApplicationCases.slice(0, 5).map(q => q.id),
      )
      startGame(
        w.state,
        'd670-section-sort',
        d670ApplicationConcepts.slice(0, 10).map(q => q.id),
      )
      await seed(page, w)
      await page.reload()
      await page.getByRole('button', { name: 'Resume Scholar Investigation' }).click()
      const card = page.locator('.game-card')
      const options = card.locator('.game-options button')
      const q = d670ApplicationCases[0]
      await expect(card.getByRole('heading', { level: 2 })).toHaveText('Classroom case 1')
      await expect(card.locator('.case-decision')).toHaveText(q.decision)
      await expect(card.getByText(/not an official WGU question/)).toHaveCount(0)
      await expect(card.getByText('Apply this rule to a new situation:')).toHaveCount(0)
      await expect(options.first()).toBeDisabled()
      await card.getByTestId('evidence-0').click()
      await expect(card.getByTestId('evidence-0')).toHaveAttribute('aria-expanded', 'true')
      await page.reload()
      await page.getByRole('button', { name: 'Resume Scholar Investigation' }).click()
      await expect(card.getByTestId('evidence-0')).toHaveAttribute('aria-expanded', 'true')
      await expect(options.first()).toBeDisabled()
      for (const i of [1, 2]) {
        await card.getByTestId('evidence-' + i).click()
        await expect(card.getByTestId('evidence-' + i)).toHaveAttribute('aria-expanded', 'true')
      }
      await expect(options.first()).toBeEnabled()
      await options.filter({ hasText: q.options[1] }).click()
      await expect(card.getByText('Why your choice does not fit:', { exact: true })).toBeVisible()
      await expect(card.getByText(q.distractorRationales![1], { exact: false }).first()).toBeVisible()
      await expect(card.getByText('Apply this rule to a new situation:', { exact: true })).toBeVisible()
      await expect(card.getByText(/Model “You can construct a bridge/)).toBeVisible()
      await expect(card.getByRole('button', { name: 'Next question' })).toBeFocused()
      await page.reload()
      await page.getByRole('button', { name: 'Resume Scholar Investigation' }).click()
      await expect(card.getByText('Why your choice does not fit:', { exact: true })).toBeVisible()
      await expect(card.getByText(/Model “You can construct a bridge/)).toBeVisible()
      await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
      await page.getByRole('button', { name: 'Resume Concept Sort' }).click()
      const sort = d670ApplicationConcepts[0]
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(sort.prompt)
      await expect(card.getByText('Apply this rule to a new situation:')).toHaveCount(0)
      await options.filter({ hasText: sort.options[2] }).click()
      await expect(card.getByText('Why your choice does not fit:', { exact: true })).toBeVisible()
      await expect(card.getByText(/Select a word for usefulness beyond one passage/)).toBeVisible()
      await expect(card.getByRole('button', { name: 'Review this lesson' })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    },
  )
}
