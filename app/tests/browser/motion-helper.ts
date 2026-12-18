import { expect, type Page } from '@playwright/test'
export async function setMotion(page: Page, target: 'device' | 'on' | 'reduced') {
  const shell = page.locator('.school')
  for (let i = 0; i < 3; i++) {
    if ((await shell.getAttribute('data-motion')) === target) break
    await page.locator('.motion-preference').click()
  }
  await expect(shell).toHaveAttribute('data-motion', target)
}
