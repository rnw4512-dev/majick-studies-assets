import { test, expect } from '@playwright/test'
import { setMotion } from './motion-helper'
import { readFile } from 'node:fs/promises'
test('effective motion overrides device, survives reload and stays out of exports', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/study')
  const shell = page.locator('.school'),
    ambient = page.locator('.room-stage .ambient-scene')
  const moving = () => ambient.evaluate(el => el.getAnimations({ subtree: true }).length)
  await expect(page.getByRole('button', { name: 'Motion: device setting (reduced)', exact: true })).toBeVisible()
  await expect.poll(moving).toBe(0)
  await setMotion(page, 'on')
  await expect.poll(moving).toBeGreaterThan(0)
  await page.reload()
  await expect(shell).toHaveAttribute('data-motion', 'on')
  await expect.poll(moving).toBeGreaterThan(0)
  await setMotion(page, 'reduced')
  await expect.poll(moving).toBe(0)
  await page.reload()
  await expect(shell).toHaveAttribute('data-motion', 'reduced')
  await page.goto('/#/archive')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export my progress' }).click()
  const raw = await readFile(await (await download).path(), 'utf8')
  expect(raw).not.toContain('aetheria-motion-preference')
  expect(JSON.parse(raw).workspace).not.toHaveProperty('motion')
  await setMotion(page, 'device')
  await expect(shell).toHaveClass(/still/)
})
test('flashcards and paper headings are dark and readable', async ({ page }) => {
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Study toolkit' }).click()
  await page.getByRole('searchbox', { name: 'Find vocabulary' }).fill('alliteration')
  const term = page.locator('.flashcard-term')
  await expect(term).toBeVisible()
  const contrast = await term.evaluate(el => {
    const lum = (c: number[]) =>
      c
        .map(v => v / 255)
        .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
    const rgb = getComputedStyle(el)
      .color.match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
    return (lum([245, 229, 192]) + 0.05) / (lum(rgb) + 0.05)
  })
  expect(contrast).toBeGreaterThanOrEqual(7)
  await expect(page.getByRole('searchbox', { name: 'Find vocabulary' })).toHaveCSS(
    'background-color',
    'rgb(255, 250, 240)',
  )
})
