import fs from 'node:fs'
const localChrome =
  process.env.LOCALAPPDATA +
  '/ms-playwright/chromium-1248/chrome-win64/chrome.exe'
import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 65000,
  expect: { timeout: 5000 },
  use: {
    baseURL: 'http://127.0.0.1:5273',
    launchOptions: {
      executablePath:
        process.env.CHROME_PATH ||
        (fs.existsSync(localChrome) ? localChrome : undefined),
    },
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run dev -- --port 5273 --strictPort',
    url: 'http://127.0.0.1:5273',
    reuseExistingServer: true,
  },
})
