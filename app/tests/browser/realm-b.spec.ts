import { expect, test } from '@playwright/test'
import { conceptSortItems } from '../../src/core/games/realm-content'
for (const width of [390, 820, 1366])
  test('Realm B matching board and section sort ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    await page.getByRole('button', { name: 'Play Memory Constellation' }).click()
    let board = page.locator('.constellation')
    const clue = board.locator('[data-star=clue]'),
      answer = board.locator('[data-star=answer]')
    await expect(clue).toHaveCount(5)
    await expect(answer).toHaveCount(5)
    await expect(clue.first()).toBeInViewport()
    const id = (await clue.first().getAttribute('data-clue'))!
    await clue.first().focus()
    await page.keyboard.press('Enter')
    await expect(clue.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(board.locator('[data-star=answer]:focus')).toHaveCount(1)
    const wrong = board.locator('[data-star=answer]:not([data-answer-id="' + id + '"])').first()
    await expect(wrong).toBeEnabled()
    await wrong.focus()
    await page.keyboard.press('Enter')
    await expect(board.getByText('✗ Not quite')).toBeVisible()
    await expect(board.getByText(/1 first-try miss · 1 moves/)).toBeVisible()
    await page.reload()
    await page.getByRole('button', { name: 'Resume Memory Constellation' }).click()
    board = page.locator('.constellation')
    await expect(clue.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(board.getByText(/1 first-try miss · 1 moves/)).toBeVisible()
    for (let i = 0; i < 5; i++) {
      const c = clue.nth(i),
        qid = (await c.getAttribute('data-clue'))!
      await c.focus()
      await page.keyboard.press('Enter')
      await expect(c).toHaveAttribute('aria-pressed', 'true')
      await expect(board.locator('[data-star=answer]:focus')).toHaveCount(1)
      const a = board.locator('[data-answer-id="' + qid + '"]')
      await expect(a).toBeEnabled()
      await a.focus()
      await page.keyboard.press('Enter')
      await expect(c).toHaveClass(/linked/)
      await expect(a).toHaveClass(/linked/)
      await expect(c).toBeDisabled()
      await expect(a).toBeDisabled()
      await expect(board.locator('.links line[visibility=visible]')).toHaveCount(i + 1)
    }
    await expect(board.getByText('4/5 first-try matches · 80%')).toBeVisible()
    await expect(board.getByText('Realm Seal +25 XP', { exact: true })).toHaveCount(1)
    await expect(board.getByText('Realm Seal +25 XP', { exact: true })).toBeVisible()
    expect(await board.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await board.getByRole('button', { name: 'Return to Game Realm' }).click()
    await page.getByRole('button', { name: 'Play Concept Sort' }).click()
    const card = page.locator('.game-card')
    await expect(card.getByRole('heading', { level: 2 })).toBeInViewport()
    const prompt = await card.getByRole('heading', { level: 2 }).innerText(),
      q = conceptSortItems.find(q => q.prompt === prompt)!
    const choices = await card.locator('.game-options button').allTextContents()
    expect(choices.length).toBe(q.options.length)
    expect(choices.every(t => !/Section [1-5]/.test(t))).toBe(true)
    await page.keyboard.press(String(choices.findIndex(t => !t.trim().endsWith(q.answer)) + 1))
    await expect(card.getByText('✗ Not quite')).toBeVisible()
    await expect(card.getByRole('button', { name: 'Next question' })).toBeFocused()
    await expect(card.getByRole('button', { name: 'Review this lesson' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await card.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(page.getByLabel('Study rewards')).toHaveText('25 XP · 5 crystals')
  })

test('resumed constellation draws nonzero first-link geometry three consecutive times', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/games')
  await page.getByRole('button', { name: 'Play Memory Constellation' }).click()
  const board = page.locator('.constellation'),
    clues = board.locator('[data-star=clue]')
  for (let i = 0; i < 3; i++) {
    const c = clues.nth(i),
      id = (await c.getAttribute('data-clue'))!
    await c.focus()
    await page.keyboard.press('Enter')
    await expect(c).toHaveAttribute('aria-pressed', 'true')
    await page.reload()
    await page.getByRole('button', { name: 'Resume Memory Constellation' }).click()
    await expect(c).toHaveAttribute('aria-pressed', 'true')
    // Resume restores the selection, not DOM focus. Re-activate the saved clue before waiting for answer focus.
    await c.focus()
    await page.keyboard.press('Enter')
    await expect(board.locator('[data-star=answer]:focus')).toHaveCount(1)
    const answer = board.locator('[data-answer-id="' + id + '"]')
    await expect(answer).toBeEnabled()
    await answer.focus()
    await page.keyboard.press('Enter')
    await expect(c).toHaveClass(/linked/)
    const line = board.locator('.links line[data-link="' + id + '"]')
    await expect(line).toHaveAttribute('visibility', 'visible')
    await expect
      .poll(() =>
        line.evaluate(el => {
          const l = el as SVGLineElement
          return l.x2.baseVal.value > l.x1.baseVal.value && l.y1.baseVal.value > 0 && l.y2.baseVal.value > 0
        }),
      )
      .toBe(true)
    await expect(board.locator('.links line[visibility=visible]')).toHaveCount(i + 1)
  }
})

test('constellation save never steals deliberately moved focus', async ({ page }) => {
  await page.goto('/#/games')
  await page.getByRole('button', { name: 'Play Memory Constellation' }).click()
  const board = page.locator('.constellation'),
    clue = board.locator('[data-star=clue]').first(),
    other = page.getByRole('button', { name: 'Save and return to Game Realm' })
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
  await clue.focus()
  await page.keyboard.press('Enter')
  await expect(board.getByText('Saving…', { exact: true })).toBeVisible()
  await other.focus()
  await expect(clue).toHaveAttribute('aria-pressed', 'true')
  await expect(board.getByText('Saving…', { exact: true })).toHaveCount(0)
  await expect(other).toBeFocused()
  const id = (await clue.getAttribute('data-clue'))!,
    answer = board.locator('[data-answer-id="' + id + '"]')
  await answer.focus()
  await page.keyboard.press('Enter')
  await expect(board.getByText('Saving…', { exact: true })).toBeVisible()
  await other.focus()
  await expect(clue).toHaveClass(/linked/)
  await expect(board.getByText('Saving…', { exact: true })).toHaveCount(0)
  await expect(other).toBeFocused()
})
