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
// Each Guardian follows its own routine in the Sanctuary painting, bats its owned favorite toy, naps on a bed,
// The scholar's avatar (owner request): choose skin, hair, hair colour, shoes, legwear and jewelry in the Atelier,
// save the look into the workspace, and find it again after reloading.
for (const width of [390, 1366])
  test('dresses and saves the avatar ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/atelier')
    await expect(page.getByRole('navigation', { name: 'Enchanted Atelier' })).toBeVisible()
    await seed(page, newWorkspace(owner, '2026-12-09T00:00:00Z'))
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Your Avatar' })
      .click()
    const room = page.getByRole('region', { name: 'Your avatar' })
    await expect(room).toBeVisible()
    const mirror = room.locator('.mirror .avatar')
    await expect(mirror.locator('img[data-layer="skin"]')).toHaveAttribute('data-item', 'tone3-medium')
    const tab = (name: string) => room.getByRole('tab', { name }).click()
    await tab('Skin tone')
    await room.getByRole('button', { name: 'Deep' }).click()
    await tab('Eye colour')
    await room.getByRole('button', { name: 'Emerald' }).click()
    await tab('Makeup')
    await room.getByRole('button', { name: 'Lips: Berry' }).click()
    await room.getByRole('button', { name: 'Lashes: Dolly' }).click()
    await expect(mirror.locator('img[data-layer="lips"]')).toHaveAttribute('data-item', 'lips-berry')
    await expect(mirror.locator('img[data-layer="lashes"]')).toHaveAttribute('data-item', 'lashes-dolly')
    await expect(mirror.locator('img[data-layer="eyes"]')).toHaveAttribute('data-item', 'eyes-emerald')
    await tab('Hairstyle')
    await room.getByRole('button', { name: 'Braided crown with charms' }).click()
    await expect(mirror.locator('img[data-layer="hair-front"]')).toHaveAttribute('data-item', 'braided-crown')
    await expect(mirror.locator('img[data-layer="hair-back"]')).toHaveCount(0)
    await tab('Hairstyle')
    await room.getByRole('button', { name: 'Curly space buns' }).click()
    await tab('Hair colour')
    await room.getByRole('button', { name: 'Amethyst' }).click()
    await tab('Tops & vests')
    await room.getByRole('button', { name: 'Wine laced vest' }).click()
    await tab('Pants & skirts')
    await room.getByRole('button', { name: 'Navy tiered skirt' }).click()
    await tab('Shoes')
    await room.getByRole('button', { name: 'Crimson Mary Jane heels' }).click()
    await expect(mirror.locator('img[data-layer="footwear"]')).toHaveAttribute('data-item', 'maryjane-heels-crimson')
    await room.getByRole('button', { name: 'Navy tall boots' }).click()
    // A gown replaces the vest and skirt; a robe goes over the outfit.
    await tab('Dresses')
    await room.getByRole('button', { name: 'Ivory ballroom gown' }).click()
    await expect(mirror.locator('img[data-layer="dress"]')).toHaveAttribute('data-item', 'dress-ivory-ballroom')
    await expect(mirror.locator('img[data-layer="skin-bare"]')).toHaveCount(1)
    await expect(mirror.locator('img[data-layer="top"]')).toHaveCount(0)
    await expect(mirror.locator('img[data-layer="bottom"]')).toHaveCount(0)
    await tab('Coats & cloaks')
    await room.getByRole('button', { name: 'Forest embroidered robe' }).click()
    await expect(mirror.locator('img[data-layer="skin-bare"]')).toHaveAttribute(
      'data-mask',
      'robe-forest-embroidered-under',
    )
    await expect(mirror.locator('img[data-layer="outerwear"]')).toHaveAttribute('data-item', 'robe-forest-embroidered')
    await page.waitForTimeout(300)
    await room.screenshot({ path: `/tmp/shots/avatar-gown-robe-${width}.png` })
    await tab('Tops & vests')
    await room.getByRole('button', { name: 'Cream bow blouse' }).click()
    await tab('Pants & skirts')
    await room.getByRole('button', { name: 'Wine trousers' }).click()
    await tab('Coats & cloaks')
    await room.getByRole('button', { name: 'Brown collared jacket' }).click()
    await page.waitForTimeout(300)
    await room.screenshot({ path: `/tmp/shots/avatar-jacket-${width}.png` })
    await tab('Coats & cloaks')
    await room.getByRole('button', { name: 'No coat' }).click()
    await tab('Tops & vests')
    await room.getByRole('button', { name: 'Wine laced vest' }).click()
    await tab('Pants & skirts')
    await room.getByRole('button', { name: 'Navy tiered skirt' }).click()
    await expect(mirror.locator('img[data-layer="dress"]')).toHaveCount(0)
    await tab('Tights & socks')
    await room.getByRole('button', { name: 'Violet Moons tights' }).click()
    await tab('Necklace')
    await room.getByRole('button', { name: 'Crescent star necklace' }).click()
    await tab('Earrings')
    await room.getByRole('button', { name: 'Crystal drop earrings' }).click()
    for (const [l, i] of [
      ['skin', 'tone5-deep'],
      ['hair-back', 'curly-space-buns'],
      ['hair-front', 'curly-space-buns'],
      ['top', 'vest-wine-laced'],
      ['bottom', 'skirt-navy-tiered'],
      ['footwear', 'tall-boots-navy'],
      ['legwear', 'tights-violet-moons'],
      ['necklace', 'necklace-crescent'],
      ['earrings', 'earrings-crystal-drop'],
    ])
      await expect(mirror.locator(`img[data-layer="${l}"]`)).toHaveAttribute('data-item', i)
    await expect(mirror.locator('img[data-layer="hair-front"]')).toHaveAttribute('style', /hue-rotate/)
    await expect(mirror.locator('img[data-layer="hair-back"]')).toHaveAttribute('style', /hue-rotate/)
    // every layer image loads
    expect(
      await mirror
        .locator('img')
        .evaluateAll(els =>
          els.every(e => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth === 420),
        ),
    ).toBe(true)
    await page.waitForTimeout(400)
    await room.screenshot({ path: `/tmp/shots/avatar-wardrobe-${width}.png` })
    await room.getByRole('button', { name: 'Save my look' }).click()
    await expect(room.getByRole('status')).toHaveText(/saved to your scholar workspace/)
    await expect(room.getByRole('button', { name: 'Look saved ✓' })).toBeDisabled()
    // Barefoot is a choice too; Undo brings back the saved shoes.
    await tab('Shoes')
    await room.getByRole('button', { name: 'Barefoot' }).click()
    await expect(mirror.locator('img[data-layer="footwear"]')).toHaveCount(0)
    await room.getByRole('button', { name: 'Undo changes' }).click()
    await expect(mirror.locator('img[data-layer="footwear"]')).toHaveAttribute('data-item', 'tall-boots-navy')
    await page.reload()
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Your Avatar' })
      .click()
    await expect(
      page.getByRole('region', { name: 'Your avatar' }).locator('.mirror img[data-layer="hair-front"]'),
    ).toHaveAttribute('data-item', 'curly-space-buns')
  })
