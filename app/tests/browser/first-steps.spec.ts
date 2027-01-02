// A brand-new scholar: three first steps on the home screen, choosing a first Guardian, naming her scholar.
import { test, expect } from '@playwright/test'
for (const width of [390, 1366])
  test(
    'a new scholar chooses a Guardian, names her scholar and finds the Course Creator ' + width,
    async ({ page }, info) => {
      test.setTimeout(90000)
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const steps = page.getByRole('region', { name: 'Begin your studies in three steps' })
      await expect(steps).toBeVisible()
      await expect(page.getByText('Your original application remains untouched')).toHaveCount(0)
      await expect(page.getByText('Legacy progress remains in the original application.')).toHaveCount(0)
      await steps.screenshot({ path: info.outputPath('steps-' + width + '.png') })
      // 1. choose a Guardian: two taps
      await steps.getByRole('link', { name: 'Choose your first Guardian' }).click()
      const picker = page.getByRole('region', { name: 'Choose your first Guardian' })
      await expect(picker.getByRole('radio')).toHaveCount(10)
      const file = info.outputPath('starter-' + width + '.png')
      await picker.getByRole('radio', { name: 'Briar' }).click()
      await expect(picker.getByRole('radio', { name: 'Briar' })).toHaveAttribute('aria-checked', 'true')
      await picker.screenshot({ path: file })
      await info.attach('starter ' + width, { path: file, contentType: 'image/png' })
      await picker.getByRole('button', { name: 'Bond with Briar' }).click()
      await expect(picker).toHaveCount(0)
      await expect(page.locator('.guardian-art img').first()).toHaveAttribute('src', /briar-guardian\.webp$/)
      await page.reload()
      await expect(page.getByRole('region', { name: 'Choose your first Guardian' })).toHaveCount(0)
      await expect(page.locator('.guardian-art img').first()).toHaveAttribute('src', /briar-guardian\.webp$/)
      // 2. name her scholar: the link opens the avatar tab
      await page.goto('/')
      await page.getByRole('link', { name: 'Name and dress your scholar' }).click()
      const wardrobe = page.getByRole('region', { name: 'Your avatar' })
      await wardrobe.getByRole('textbox', { name: 'Her name' }).fill('Mia')
      await wardrobe.getByRole('button', { name: 'Save name' }).click()
      await expect(wardrobe.getByRole('status')).toContainText('Mia')
      // 3. add a course: the link opens the Course Creator
      await page.goto('/')
      const after = page.getByRole('region', { name: 'Begin your studies in three steps' })
      await expect(after.getByText('✓ done')).toHaveCount(2)
      await after.getByRole('link', { name: 'Add your own course' }).click()
      await expect(page.locator('#course-creator')).toHaveAttribute('open', '')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    },
  )
