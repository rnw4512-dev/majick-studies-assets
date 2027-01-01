import base from './playwright.config'
import { defineConfig } from '@playwright/test'
export default defineConfig({
  ...base,
  testDir: './tests/browser',
  use: { ...base.use, launchOptions: { executablePath: '/usr/bin/google-chrome' } },
})
