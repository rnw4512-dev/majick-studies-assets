import { test, expect } from '@playwright/test'
import { d670Rehearsal } from '../../src/core/d670-pa'

const lab = d670Rehearsal.practiceTracks![0]
for (const width of [390, 1366]) {
  test('PA response lab keeps full rehearsal and evidence separate at ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/trials/pa')
    const tracks = page.getByRole('navigation', { name: 'Rehearsal practice tracks' })
    const full = tracks.getByRole('button', { name: /Full vocabulary rehearsal/ })
    const responseLab = tracks.getByRole('button', { name: /Classroom Response Lab/ })
    const script = page.getByRole('group', { name: 'Scripted teacher responses' })
    await expect(full).toHaveAttribute('aria-pressed', 'true')
    await page.getByLabel('Practice word').selectOption('transport')
    await page.getByLabel('Practice mode').selectOption('rehearsal')
    await page.getByRole('button', { name: 'Start new rehearsal' }).click()
    await expect(page.getByText('Step 1 of 11')).toBeVisible()
    await page.getByRole('button', { name: /Thank you for telling me|thank you for telling me/ }).click()
    await page.getByRole('button', { name: 'Next student response' }).click()
    const definition = page.getByLabel('Definition', { exact: true })
    await definition.fill('Carry something from one place to another.')
    await definition.blur()
    await expect(responseLab).toBeEnabled()
    await responseLab.click()
    await expect(page.getByRole('heading', { name: 'Classroom Response Lab', exact: true })).toBeVisible()
    await expect(page.getByLabel('Practice word')).toHaveValue('construct')
    await expect(page.getByLabel('Practice mode')).toHaveValue('rehearsal')
    await page.getByRole('button', { name: 'Start new rehearsal' }).click()
    await expect(page.getByText('Step 1 of 10')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Four-part word map' })).toHaveCount(0)
    await page.getByRole('checkbox', { name: /Speak first/ }).check()
    await expect(script).toHaveCount(0)
    await page.getByRole('button', { name: 'Reveal scripted responses' }).click()
    await script.getByRole('button', { name: lab.steps('construct')[0].options[0], exact: true }).click()
    await expect(page.getByText('Try a different approach')).toBeVisible()
    await page.getByRole('button', { name: 'Practice the correction and retry' }).click()
    await script.getByRole('button', { name: lab.steps('construct')[0].options[1], exact: true }).click()
    await page.getByRole('button', { name: 'Next student response' }).click()
    await expect(page.getByText('Step 2 of 10')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Verify an accurate student explanation' })).toBeVisible()
    const evidence = page.getByLabel('Mina Russell', { exact: true })
    await evidence.fill('Need a fresh example after guided support.')
    await evidence.blur()
    await expect(evidence).toBeEnabled()
    await page.reload()
    await expect(responseLab).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Step 2 of 10')).toBeVisible()
    await expect(evidence).toHaveValue('Need a fresh example after guided support.')
    await full.click()
    await expect(page.getByText('Step 2 of 11')).toBeVisible()
    await expect(definition).toHaveValue('Carry something from one place to another.')
    await responseLab.click()
    await expect(page.getByText('Step 2 of 10')).toBeVisible()
    await expect(evidence).toHaveValue('Need a fresh example after guided support.')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    if (width === 1366) {
      for (const [i, item] of lab.steps('construct').entries()) {
        if (i === 0) continue
        await script.getByRole('button', { name: item.options[item.answer], exact: true }).click()
        await page.getByRole('button', { name: i === 9 ? /Complete rehearsal/ : /Next student response/ }).click()
      }
      await expect(page.getByRole('heading', { name: 'Trial complete' })).toBeVisible()
      await expect(page.getByText('9/10', { exact: true })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Teaching moves to rehearse again' })).toBeVisible()
      await expect(
        page.getByText('This unnecessarily limits a useful cross-subject word to a physical object.'),
      ).toBeVisible()
      await expect(page.getByText('Completed rehearsals (1)')).toBeVisible()
    }
    await expect(page.getByLabel('Study rewards')).toContainText('0 XP')
    expect(errors).toEqual([])
  })
}
