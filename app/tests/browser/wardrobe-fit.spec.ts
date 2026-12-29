import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

// Wardrobe layers fit her body (tools/fit-wardrobe.py). Decodes the real art in the page and checks the pixels:
// - her hand never covers a top's sleeve: every sleeve pixel over her hand and the forearm it reaches up into (row 393 down) is in the top's cuff piece,
//   which is drawn over her hand, so her wrist goes into the sleeve;
// - a coat's under-mask never cuts a see-through hole between its sleeves or below its hem.
type Item = { id: string; cuff?: boolean }
const cats = (
  JSON.parse(readFileSync('src/core/avatar-catalog.json', 'utf8')) as { categories: Record<string, Item[]> }
).categories
const tops = cats.top.filter(t => t.cuff).map(t => t.id)
const coats = cats.outerwear.map(t => t.id)

test('sleeves cover her wrists and coats leave no holes', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(
    async ({ tops, coats }) => {
      const base = '/assets/avatar/'
      const alpha = async (path: string) => {
        const bmp = await createImageBitmap(await (await fetch(base + path)).blob())
        const c = new OffscreenCanvas(bmp.width, bmp.height)
        const g = c.getContext('2d')!
        g.drawImage(bmp, 0, 0)
        const d = g.getImageData(0, 0, bmp.width, bmp.height).data
        const a = new Uint8Array(bmp.width * bmp.height)
        for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]
        return { a, w: bmp.width, h: bmp.height }
      }
      const hand = await alpha('skin/tone3-medium-hands.webp')
      const bare: Record<string, number> = {}
      for (const id of tops) {
        const [g, c] = await Promise.all([alpha('top/' + id + '.webp'), alpha('top/' + id + '-cuff.webp')])
        let n = 0
        for (let y = 393; y < g.h; y++)
          for (let x = 0; x < g.w; x++) {
            const i = y * g.w + x
            if (hand.a[i] > 20 && g.a[i] > 40 && c.a[i] <= 20) n++
          }
        bare[id] = n
      }
      const holes: Record<string, number> = {}
      for (const id of coats) {
        const u = await alpha('outerwear/' + id + '-under.webp')
        let n = 0
        // her middle (between the sleeves) at hip and chest height, and everything below the sleeve band
        for (const y of [300, 400, 470]) for (let x = 180; x < 240; x++) if (u.a[y * u.w + x] < 250) n++
        for (let y = 530; y < u.h; y += 10) for (let x = 0; x < u.w; x += 5) if (u.a[y * u.w + x] < 250) n++
        holes[id] = n
      }
      return { bare, holes }
    },
    { tops, coats },
  )
  expect(Object.keys(result.bare).length).toBeGreaterThan(10)
  for (const [id, n] of Object.entries(result.bare)) expect(n, id).toBe(0)
  for (const [id, n] of Object.entries(result.holes)) expect(n, id).toBe(0)
})
