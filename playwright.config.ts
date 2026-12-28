import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3100)
/** A second copy of the site with production settings, to prove that unconfirmed facts stay hidden. */
export const PRODUCTION = `http://localhost:${port + 1}`

const serve = (at: number, env: Record<string, string>) => ({
  command: `npm run build && npx next start -p ${at}`,
  url: `http://localhost:${at}/en`,
  env: { SITE_URL: `http://localhost:${at}`, ...env },
  timeout: 240_000,
  reuseExistingServer: true,
})

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 4,
  // The accessibility checks are heavy, and a busy computer needs more than the usual 30 seconds.
  timeout: 60_000,
  reporter: 'line',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'safari', use: devices['Desktop Safari'] },
    { name: 'android', use: { ...devices['Pixel 7'], channel: 'chrome' } },
    { name: 'iphone', use: devices['iPhone 15'] },
  ],
  webServer: [
    { command: `node tests/backend.mjs ${port + 2}`, url: `http://127.0.0.1:${port + 2}/`, reuseExistingServer: true },
    serve(port, { NEXT_DIST_DIR: '.next-e2e' }),
    serve(port + 1, { NEXT_DIST_DIR: '.next-production', SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'live', BACKEND_URL: `http://127.0.0.1:${port + 2}` }),
  ],
})
