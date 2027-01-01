import { test, expect, type Page } from '@playwright/test'
import { rooms } from '../../src/core/router'
// A damaged save must never crash a room. Every saved field the app reads is replaced with a wrong
// shape (text, a list, an object of the wrong kind) and every room and page is opened.
const fields: Record<string, string[]> = {
  progress: [
    'd669StudyV1',
    'd670StudyV1',
    'd670PAPracticeV1',
    'memoryVaultV1',
    'lastStudyRewardV1',
    'eggFragmentStudyV1',
    'studyRewardDayV1',
    'manipulativePracticeV1',
    'workshopCheckpointsV1',
    'workshopIndependentV1',
    'assessmentBonusV1',
    'repeatStudyV1',
    'vaultDailyV1',
    'sharedGamesV1',
    'D669',
  ],
  extensions: [
    'avatarV1',
    'focusV1',
    'sanctuaryFurnitureV1',
    'legacyImportV1',
    'guardianIdentityMigration',
    'legacyD669Mapping',
  ],
  inventory: ['vaultV1', 'treasuryV1', 'gameCollectiblesV1'],
  journal: ['scholarGrimoireV1'],
  sanctuary: [
    'activeGuardianId',
    'careInventory',
    'careOwned',
    'completedHatches',
    'focusEggId',
    'gameFlourish',
    'lastLoot',
    'lastStudyGrowth',
  ],
  settings: ['focusMinutes', 'longBreakMinutes', 'shortBreakMinutes'],
}
const shapes: Record<string, unknown> = {
  text: 'damaged',
  list: [1, 'x', null, { nested: true }],
  object: {
    attempts: 'x',
    session: 4,
    cards: [1],
    current: 'x',
    history: {},
    ingredients: [3],
    potions: 'x',
    owned: 7,
    look: 'x',
    pieces: 'x',
    section: -1,
    ledger: 'x',
  },
}
const pages = ['#/', ...rooms.slice(1).map(r => '#/' + r.id), '#/study/story', '#/trials/pa', '#/archive']

async function damage(page: Page, shape: unknown) {
  await page.evaluate(
    async ({ fields, shape }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open('aetheria-next-workspaces-v1', 1)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('workspaces', 'readwrite'),
          store = tx.objectStore('workspaces'),
          req = store.get('aetheria-local-scholar')
        req.onsuccess = () => {
          const w = req.result
          for (const [section, keys] of Object.entries(fields)) for (const key of keys) w.state[section][key] = shape
          w.state.guardians = { luna: shape, moss: { type: 'moss', name: 7, xp: 'x' } }
          w.state.eggs = { egg1: shape }
          store.put(w, w.owner)
        }
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      db.close()
    },
    { fields, shape },
  )
}

for (const [name, shape] of Object.entries(shapes))
  test('a save damaged as ' + name + ' never crashes a room', async ({ page }) => {
    test.setTimeout(120000)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(page.url().split('#')[1] + ': ' + String(e)))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    await expect(page.getByRole('heading', { name: /Elementary Literacy Curriculum/ })).toBeVisible()
    await damage(page, shape)
    for (const hash of pages) {
      await page.goto('/' + hash)
      await page.reload()
      await expect(page.locator('#main-heading')).toBeVisible()
      await page.waitForTimeout(400)
      const alerts = await page.getByRole('alert').allInnerTexts()
      if (alerts.length) errors.push(hash + ' alert: ' + alerts.join(' | '))
      if (await page.getByText(/^Opening /).count()) errors.push(hash + ' still opening')
    }
    const kept = await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open('aetheria-next-workspaces-v1', 1)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      const w = await new Promise<{ state: { progress: Record<string, unknown>; inventory: Record<string, unknown> } }>(
        resolve => {
          const req = db.transaction('workspaces').objectStore('workspaces').get('aetheria-local-scholar')
          req.onsuccess = () => resolve(req.result)
        },
      )
      db.close()
      return [w.state.progress.memoryVaultV1, w.state.inventory.vaultV1]
    })
    // Damaged fields are never silently wiped by merely opening rooms.
    expect(kept).toEqual([shape, shape])
    expect(errors).toEqual([])
  })

for (const [name, shape] of Object.entries(shapes))
  test('rewards still work on a save damaged as ' + name, async ({ page }) => {
    page.on('dialog', d => d.accept())
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    await expect(page.getByRole('heading', { name: /Elementary Literacy Curriculum/ })).toBeVisible()
    await damage(page, shape)
    await page.reload()
    await page.getByRole('button', { name: 'Independent section 1', exact: true }).click()
    const answers = page.locator('.d669-answers > button')
    await answers.first().click()
    await expect(page.locator('.d669-feedback')).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await page.getByRole('button', { name: /Next question/ }).click()
    await answers.nth(1).click()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await page.goto('/#/sanctuary')
    await expect(page.locator('#main-heading')).toBeVisible()
    await page.goto('/#/atelier')
    await expect(page.locator('#main-heading')).toBeVisible()
    expect(errors).toEqual([])
  })
