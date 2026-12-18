import { expect, test } from '@playwright/test'
import { questions } from '../../src/core/d669-content'
for (const width of [390, 820, 1366])
  test('Realm A keyboard, layout and reduced motion ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    for (const name of ['Guardian Gauntlet', 'Hex Breaker', 'Scholar Investigation']) {
      await page.getByRole('button', { name: 'Play ' + name, exact: true }).click()
      const card = page.locator('.game-card')
      await expect(card.getByRole('heading', { level: 2 })).toBeInViewport()
      if (name === 'Hex Breaker') {
        const valid = card.getByRole('button', { name: 'Valid', exact: true })
        await valid.focus()
        await page.keyboard.press('Enter')
        await expect(valid).toHaveAttribute('aria-pressed', 'true')
        await expect(card.getByText(/Final answer:/)).toBeVisible()
      } else {
        if (name === 'Scholar Investigation') {
          await expect(card.locator('.case-decision')).toHaveText(/\?$/)
          for (let i = 0; i < 3; i++) {
            const evidence = card.getByTestId('evidence-' + i)
            await evidence.focus()
            await page.keyboard.press('Enter')
            await expect(evidence).toHaveAttribute('aria-expanded', 'true')
          }
        }
        await expect(card.locator('.game-options button').first()).toBeInViewport()
        const prompt = await card.getByRole('heading', { level: 2 }).innerText()
        const q = questions.find(q => q.prompt === prompt)
        const choices = await card.locator('.game-options button').allTextContents()
        const ix = q ? choices.findIndex(t => t.trim().endsWith(q.answer)) : 0
        await page.keyboard.press(String(ix + 1))
        if (name === 'Guardian Gauntlet')
          await expect(card.getByRole('status').filter({ hasText: /−\d+% ward/ })).toBeVisible()
      }
      await expect(card.getByRole('button', { name: 'Next question' })).toBeFocused()
      await expect(card.getByRole('button', { name: 'Review this lesson' })).toBeVisible()
      expect(await card.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0)
      await page.keyboard.press('Enter')
      await expect(
        card.getByText('Question 2 / ' + (name === 'Guardian Gauntlet' ? 12 : name === 'Hex Breaker' ? 8 : 5)),
      ).toBeVisible()
      await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
      await expect(page.getByRole('button', { name: 'Resume ' + name })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
test('Hexed correction and automatically applies queued answer key', async ({ page }) => {
  await page.goto('/#/games')
  await page.getByRole('button', { name: 'Play Hex Breaker' }).click()
  const card = page.locator('.game-card')
  const hex = card.getByRole('button', { name: 'Hexed', exact: true })
  // Delay the native IDB open used by this save, without changing app code.
  await page.evaluate(() => {
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function (...args: Parameters<IDBFactory['open']>) {
      const request = open.apply(this, args)
      const original = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'onsuccess')!
      Object.defineProperty(request, 'onsuccess', {
        configurable: true,
        set(fn) {
          original.set!.call(this, (e: Event) => setTimeout(() => fn.call(this, e), 120))
        },
        get() {
          return original.get!.call(this)
        },
      })
      return request
    }
  })
  await hex.focus()
  await page.keyboard.press('Enter')
  await expect(card.getByText('Saving…', { exact: true })).toBeVisible()
  await page.keyboard.press('1')
  await expect(hex).toHaveAttribute('aria-pressed', 'true')
  await expect(card.getByRole('button', { name: 'Next question' })).toBeFocused()
  await expect(card.getByText(/Final answer:/)).toBeVisible()
})
