import { test, expect, type Page } from '@playwright/test'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import type { Workspace } from '../../src/core/workspace'
import { setMotion } from './motion-helper'
async function read(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ dbName, storeName }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      try {
        return await new Promise<Workspace>((resolve, reject) => {
          const r = db.transaction(storeName, 'readonly').objectStore(storeName).get('aetheria-local-scholar')
          r.onsuccess = () => resolve(r.result)
          r.onerror = () => reject(r.error)
        })
      } finally {
        db.close()
      }
    },
    { dbName: LOCAL_DB, storeName: LOCAL_STORE },
  )
}
for (const width of [390, 1366])
  test('Focus visit is read-only, settings save only focusV1, timer stays local ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/trials')
    await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
    const before = await read(page)
    await page.goto('/#/journal')
    const focus = page.getByRole('region', { name: 'Focus Tools' })
    await expect(focus).toBeVisible()
    await expect(focus.getByRole('button', { name: 'Start', exact: true })).toBeEnabled()
    expect(await read(page)).toEqual(before)
    await setMotion(page, 'reduced')
    await focus.getByLabel('Focus minutes').fill('1')
    await focus.getByLabel('Focus minutes').blur()
    await focus.getByRole('button', { name: 'Reset timer' }).click()
    await expect(focus.getByRole('timer')).toHaveText('01:00')
    await focus.getByRole('button', { name: 'Start', exact: true }).click()
    await focus.getByRole('button', { name: 'Pause' }).click()
    expect(await read(page)).toEqual(before)
    await focus.getByLabel('My study goal').fill('Review phonics')
    await focus.getByLabel('Task', { exact: true }).fill('Read notes')
    await focus.getByRole('button', { name: 'Add task' }).click()
    await focus.getByRole('button', { name: 'Save focus settings' }).click()
    await expect(focus.getByText('Focus settings saved.')).toBeVisible()
    const after = await read(page)
    expect(after.state).toEqual({
      ...before.state,
      extensions: {
        ...before.state.extensions,
        focusV1: {
          schemaVersion: 1,
          focusMinutes: 1,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          goal: 'Review phonics',
          checklist: ['Read notes'],
        },
      },
    })
    expect(after.localRevision).toBe(before.localRevision + 1)
    await page.reload()
    await expect(focus.getByLabel('My study goal')).toHaveValue('Review phonics')
    expect(await read(page)).toEqual(after)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  })
