import { test, expect, type Locator } from '@playwright/test'
const games = [
  ['Guardian Gauntlet', 'gauntlet-arena-v1'],
  ['Hex Breaker', 'hex-breaker-workshop-v1'],
  ['Scholar Investigation', 'oracle-council-table-v1'],
  ['Memory Constellation', 'starbound-observatory-v1'],
  ['Concept Sort', 'five-gate-hall-v1'],
] as const
const art = [
  ...games.map(x => x[1]),
  'whispering-library-desk-v1',
  'seal-celebration-circle-v1',
  'guardian-hatching-dome-v1',
]
const icons = [
  'puzzle-star-tokens',
  'puzzle-gear-box',
  'puzzle-star-chest',
  'puzzle-crystal-pieces',
  'puzzle-ring-lock',
  'chess-king',
  'chess-queen',
  'chess-bishop',
  'chess-knight',
  'chess-rook',
  'chess-pawn',
]
async function checkBanner(banner: Locator, name: string, width: number) {
  await expect(banner).toBeVisible()
  const img = banner.locator('picture > img')
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
  expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(
    name + (width <= 820 ? '-820' : '') + '.webp',
  )
  expect((await banner.boundingBox())!.height).toBeGreaterThanOrEqual(90)
  const metrics = await banner.evaluate(el => {
    const img = el.querySelector('picture > img')!,
      r = img.getBoundingClientRect()
    const rgb = (v: string) => v.match(/[\d.]+/g)!.map(Number)
    const lum = (v: number[]) =>
      v
        .map(x => x / 255)
        .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
        .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0)
    const label = el.querySelector('.banner-label')!,
      s = getComputedStyle(label)
    const overlap = Array.from(el.querySelectorAll('*'))
      .filter(n => !n.contains(img) && n !== img && n !== label)
      .some(n => {
        const b = n.getBoundingClientRect(),
          style = getComputedStyle(n)
        return (
          b.top < r.top + r.height * 0.65 &&
          b.bottom > r.top &&
          b.right > r.left &&
          b.left < r.right &&
          Number(style.opacity) > 0.5
        )
      })
    const panel = getComputedStyle(el.parentElement!)
    const panelBg = panel.backgroundImage.match(/rgb\([^)]*\)/g)?.map(rgb) ?? [rgb(panel.backgroundColor)]
    return {
      opacity: getComputedStyle(img).opacity,
      bannerOpacity: getComputedStyle(el).opacity,
      overlap,
      contrast: (lum(rgb(s.color)) + 0.05) / (lum(rgb(s.backgroundColor)) + 0.05),
      panelContrast: Math.min(
        ...panelBg.map(
          bg =>
            (lum(rgb(panel.color)) + 0.05) /
            (lum(bg.slice(0, 3).map(x => x * (bg[3] ?? 1) + 255 * (1 - (bg[3] ?? 1)))) + 0.05),
        ),
      ),
    }
  })
  expect(metrics.opacity).toBe('1')
  expect(metrics.bannerOpacity).toBe('1')
  expect(metrics.overlap).toBe(false)
  expect(metrics.contrast).toBeGreaterThanOrEqual(4.5)
  expect(metrics.panelContrast).toBeGreaterThanOrEqual(4.5)
}
for (const width of [390, 820, 1366, 1918]) {
  test('game art loads and stays readable ' + width, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    await expect(page.getByRole('heading', { name: 'Choose your trial' })).toBeVisible()
    await expect(page.locator('.realm-intro')).toHaveCount(1)
    const base = await page.evaluate(() => new URL('assets/scenes/', document.baseURI).href)
    for (const name of art) {
      const response = await request.get(base + 'games/' + name + (width <= 820 ? '-820' : '') + '.webp')
      expect(response.ok()).toBe(true)
      expect(response.headers()['content-type']).toContain('image/')
    }
    for (const name of icons) {
      const response = await request.get(base + 'arcade/' + name + '.webp')
      expect(response.ok()).toBe(true)
      expect(response.headers()['content-type']).toContain('image/')
    }
    const overflow = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    for (const [name, file] of games) {
      await checkBanner(
        page
          .locator('.realm-grid article')
          .filter({ has: page.getByRole('heading', { name: new RegExp(name) }) })
          .locator('.game-banner'),
        file,
        width,
      )
    }
    await overflow()
    for (const [name, file] of games) {
      await page.getByRole('button', { name: 'Play ' + name, exact: true }).click()
      await checkBanner(page.locator('.game-card .game-banner'), file, width)
      await overflow()
      await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
    }
    await page.getByRole('button', { name: 'Open Oracle Lens' }).click()
    await checkBanner(page.locator('.oracle .game-banner').first(), 'oracle-council-table-v1', width)
    await overflow()
    await page.getByRole('link', { name: 'The Whispering Library' }).click()
    await checkBanner(page.locator('.whispering-library .game-banner').first(), 'whispering-library-desk-v1', width)
    await overflow()
  })
}
