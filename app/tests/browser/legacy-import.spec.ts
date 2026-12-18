import { test, expect } from '@playwright/test'

test('synthetic import compares balances, requires confirmation and leaves browser saves untouched', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('moonlit_learning_v1', 'legacy sentinel')
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Legacy import practice' }).click()
  await expect(page.getByRole('heading', { name: 'Legacy import practice' })).toBeFocused()
  await expect(page.getByText('1234 XP · 26 crystals · 3 chests · 4 fragments · 1 reward receipt')).toBeVisible()
  await expect(page.getByText('980 XP · 18 crystals · 0 chests · 2 fragments · 1 reward receipt')).toBeVisible()

  const apply = page.getByRole('button', { name: 'Apply practice import' })
  const consent = page.getByRole('checkbox', { name: 'Use the selected save for this practice import' })
  await expect(apply).toBeDisabled()
  await page.getByRole('radio', { name: /Main save/ }).check()
  await consent.check()
  await page.getByRole('radio', { name: /Known-good backup/ }).check()
  await expect(consent).not.toBeChecked()
  await expect(apply).toBeDisabled()
  await consent.check()
  await apply.click()
  await expect(page.getByText('Practice import applied.', { exact: false })).toContainText(
    '980 XP, 18 crystals, 0 chests, 2 fragments',
  )
  expect(await page.evaluate(() => localStorage.getItem('moonlit_learning_v1'))).toBe('legacy sentinel')
})

test('reviewing a legacy backup displays its summary without writing to storage', async ({ page }) => {
  await page.goto('/#/import-preview')
  const before = await page.evaluate(() =>
    JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]),
  )
  const payload = {
    type: 'MajickStudiesSave',
    schemaVersion: 1,
    state: { courses: { D772: {} }, progress: { D772: { answers: [], xp: 4242 } } },
  }
  await page.getByLabel('Choose legacy backup files').setInputFiles({
    name: 'synthetic-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(payload)),
  })
  const review = page.getByRole('region', { name: 'Compare Aetheria backups' })
  await expect(review.getByRole('cell', { name: '4242', exact: true })).toBeVisible()
  await expect(review.getByRole('cell', { name: 'D772', exact: true })).toBeVisible()
  expect(
    await page.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)])),
  ).toBe(before)
})

test('Archive compares two old saves, requires selection and consent, restores and retains recovery', async ({
  page,
}) => {
  await page.goto('/#/archive')
  const region = page.getByRole('region', { name: 'Bring over my old-app progress' })
  await expect(region).toBeVisible()
  const payload = (xp: number) => ({
    type: 'MajickStudiesSave',
    schemaVersion: 1,
    state: {
      courses: { D669: {} },
      progress: { D669: { answers: [] } },
      majickAccount: { xp, crystals: 5 },
      legacy: {
        pets: [{ id: 'synthetic-guardian', type: 'luna', name: 'Synthetic Velora', studyXP: 80 }],
        eggs: [{ id: 'synthetic-egg', type: 'rook', progress: 1, goal: 22 }],
      },
    },
  })
  await region.getByLabel('Choose legacy backup files').setInputFiles(
    [100, 200].map(x => ({
      name: 'synthetic-' + x + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(payload(x))),
    })),
  )
  await expect(region.getByRole('cell', { name: '200', exact: true })).toBeVisible()
  const restore = region.getByRole('button', { name: 'Restore selected old-app backup' })
  await expect(restore).toBeDisabled()
  await region.getByLabel('Backup to convert').selectOption({ label: 'synthetic-200.json' })
  await expect(restore).toBeDisabled()
  await region.getByRole('checkbox').check()
  await restore.click()
  await expect(region.getByRole('status')).toContainText('Old-app progress restored')
  await expect(page.getByLabel('Study rewards')).toContainText('200 XP')
  await page.goto('/#/sanctuary')
  await expect(page.getByRole('heading', { name: 'Synthetic Velora', exact: true })).toBeVisible()
  await expect(page.getByText('Level 3 · 0 / 40 XP toward next level')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Synthetic Velora', exact: true })).toBeVisible()
  await page.goto('/#/archive')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download latest retained recovery copy' }).click()
  expect((await download).suggestedFilename()).toBe('aetheria-before-restore.json')
})
