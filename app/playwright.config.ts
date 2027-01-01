import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './tests/browser',
  use: {
    baseURL,
    browserName: 'chromium',
    // New visitors start on D670 (the current course). Most suites exercise D668's screens, so they begin
    // with D668 chosen; tests about the default clear this (see course-default.spec.ts).
    storageState: {
      cookies: [],
      origins: [{ origin: baseURL, localStorage: [{ name: 'aetheria-course-choice', value: 'D668' }] }],
    },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
