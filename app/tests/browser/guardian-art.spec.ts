import { test, expect, type Page, type Locator } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import {
  normalizeGuardianIdentities,
  migrateGuardianIdentities,
  dedupeGuardianNames,
} from '../../src/core/guardian-identity'
import { startRealmGame } from '../../src/core/games/session'
import { setMotion } from './motion-helper'
const owner = 'aetheria-local-scholar'
function fixture(egg = false) {
  const w = newWorkspace(owner, '2026-12-06T00:00:00Z')
  w.localRevision = 7
  w.state.rewards.xp = 80
  w.state.rewards.crystals = 9
  w.state.rewards.receipts['fixture:earned'] = true
  w.state.guardians.g = {
    type: 'rook',
    displayName: 'Corvin',
    hue: 72,
    bond: 17,
    studyXP: 120,
    familiar: { seenStage: 'Apprentice' },
  }
  w.state.sanctuary.activeGuardianId = 'g'
  if (egg) w.state.eggs.e = { type: 'rook', progress: 10, goal: 10 }
  else startRealmGame(w.state, 'guardian-gauntlet')
  normalizeGuardianIdentities(w.state)
  migrateGuardianIdentities(w.state)
  dedupeGuardianNames(w.state)
  return w
}
async function seed(page: Page, w: Workspace) {
  await page.goto('/#/trials')
  await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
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
  await page.goto('/#/sanctuary')
  await page.reload()
  await expect(page.getByRole('region', { name: 'Your Celestial Sanctuary' })).toBeVisible()
}
async function saved(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ owner, dbName, storeName }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      try {
        return await new Promise<Workspace>((resolve, reject) => {
          const req = db.transaction(storeName, 'readonly').objectStore(storeName).get(owner)
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error)
        })
      } finally {
        db.close()
      }
    },
    { owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
  )
}
async function alpha(img: Locator) {
  await expect(img).toHaveAttribute('src', /canon\/[a-z]+-guardian\.webp$/)
  await expect
    .poll(() =>
      img.evaluate((el: HTMLImageElement) => {
        if (!el.complete || !el.naturalWidth) return -1
        const c = document.createElement('canvas')
        c.width = el.naturalWidth
        c.height = el.naturalHeight
        const ctx = c.getContext('2d')!
        ctx.drawImage(el, 0, 0)
        return ctx.getImageData(0, 0, 1, 1).data[3]
      }),
    )
    .toBe(0)
}
for (const width of [390, 1366]) {
  test('Hatch reveal transparent cutout, caption and controls ' + width, async ({ page }, info) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await seed(page, fixture(true))
    await setMotion(page, 'on')
    await page.getByRole('button', { name: 'Reveal Guardian', exact: true }).click()
    const panel = page.getByRole('region', { name: 'Guardian hatching moment' })
    await expect(panel.getByRole('button', { name: 'Skip', exact: true })).toBeVisible()
    if (width === 390) await panel.getByRole('button', { name: 'Skip', exact: true }).click()
    else await page.keyboard.press('Escape')
    await expect(panel.getByText('New Bond · A spark begins', { exact: true })).toBeVisible()
    await alpha(panel.locator('.revealed-pet>img'))
    await expect(page.locator('img[src*="evolution_stages/"]')).toHaveCount(0)
    const path = info.outputPath('guardian-art-hatch-' + width + '.png')
    await panel.screenshot({ path, animations: 'disabled' })
    await info.attach('hatch ' + width, { path, contentType: 'image/png' })
    await panel.getByRole('button', { name: 'Close hatching moment' }).click()
    await expect(panel).toHaveCount(0)
    await seed(page, fixture(true))
    await setMotion(page, 'reduced')
    await page.getByRole('button', { name: 'Reveal Guardian', exact: true }).click()
    await expect(panel.getByText('New Bond · A spark begins')).toBeVisible()
    await expect(panel.getByRole('button', { name: 'Skip', exact: true })).toHaveCount(0)
    await alpha(panel.locator('.revealed-pet>img'))
  })
  test('Creature art and reference banner are read-only ' + width, async ({ page }, info) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    const w = fixture()
    await seed(page, w)
    await setMotion(page, 'reduced')
    const banner = page.getByRole('img', { name: 'Twilight Raven evolution stages' })
    await expect(banner).toHaveAttribute('src', /evolution_banners\/rook-evolution\.webp$/)
    await expect(banner).toHaveAttribute('loading', 'lazy')
    await banner.scrollIntoViewIfNeeded()
    await expect
      .poll(() => banner.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 1800))
      .toBe(true)
    expect(await banner.evaluate(el => getComputedStyle(el).filter)).toBe('none')
    await expect(page.getByText('Current stage: Apprentice', { exact: true })).toBeVisible()
    await alpha(page.locator('.guardian-art img'))
    await alpha(page.locator('.guardian-roster img').first())
    if (width === 1366) {
      const path = info.outputPath('guardian-art-sanctuary-1366.png')
      await page.getByRole('region', { name: 'Your Celestial Sanctuary' }).screenshot({ path, animations: 'disabled' })
      await info.attach('sanctuary 1366', { path, contentType: 'image/png' })
    }
    await page.goto('/#/games')
    await page.getByRole('button', { name: 'Resume Guardian Gauntlet' }).click()
    await alpha(page.locator('.battle-stage .hero-art'))
    const boss = page.locator('.battle-stage img.boss')
    await expect(boss).toBeVisible()
    await expect(boss).toHaveAttribute(
      'src',
      /assets\/scenes\/battles\/grivven\/(idle|idle-blink|stagger|walk-a|walk-b)\.webp$/,
    )
    await expect(boss).toHaveAttribute('alt', 'Professor Grivven')
    await alpha(page.locator('[data-testid=game-guardian] img'))
    await expect(page.locator('img[src*="evolution_stages/"]')).toHaveCount(0)
    await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
    await page.getByRole('button', { name: 'Open Oracle Lens' }).click()
    await page.getByText('Investigating with Corvin', { exact: true }).click()
    await alpha(
      page.getByRole('region', { name: 'Oracle Lens', exact: true }).getByRole('img', { name: 'Corvin', exact: true }),
    )
    await expect(page.locator('img[src*="evolution_stages/"]')).toHaveCount(0)
    await page.goto('/#/trials')
    await alpha(page.locator('.exam-companion img'))
    await expect(page.locator('img[src*="evolution_stages/"]')).toHaveCount(0)
    for (const route of ['study', 'learn']) {
      await page.goto('/#/' + route)
      const companion = page
        .locator('details')
        .filter({ has: page.locator('summary').filter({ hasText: 'Studying with Corvin' }) })
      await expect(companion).toHaveCount(1)
      if (!(await companion.evaluate((el: HTMLDetailsElement) => el.open))) await companion.locator('summary').click()
      await expect(companion).toHaveJSProperty('open', true)
      await alpha(companion.locator('img[alt="Corvin"]'))
      await expect(companion.locator('img[alt="Corvin"]')).toBeVisible()
      await expect(page.locator('img[src*="evolution_stages/"]')).toHaveCount(0)
    }
    expect(await saved(page)).toEqual(w)
  })
}
