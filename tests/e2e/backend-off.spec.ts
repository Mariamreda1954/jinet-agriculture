import { spawn, type ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'

// A server of its own on the live build, so that stopping its backend disturbs no other test.
const port = Number(new URL(PRODUCTION).port) + 2
const site = `http://localhost:${port}`
const backendUrl = `http://127.0.0.1:${port + 1}`
let server: ChildProcess
let backend: ChildProcess | undefined
const up = (url: string) => expect.poll(() => fetch(url).then(({ status }) => status, () => 0), { timeout: 20_000 }).toBe(200)

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'It tests the server, so one browser is enough.')
test.beforeAll(async ({ browserName }, { project }) => {
  if (browserName !== 'chromium' || project.name !== 'chrome') return
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
    env: { ...process.env, NEXT_DIST_DIR: '.next-production', SITE_ENV: 'production', NEXT_PUBLIC_DATA_MODE: 'live', SITE_URL: PRODUCTION, BACKEND_URL: backendUrl }, stdio: 'ignore',
  })
  await up(`${site}/en/about`)
})
test.afterAll(() => { server?.kill(); backend?.kill() })

test('pages open without a backend, fill when it comes, and keep their content when it stops', async ({ page }, { project }) => {
  test.skip(project.name !== 'chrome')
  await page.goto(`${site}/en/news`)
  await expect(page.getByRole('heading', { level: 1, name: 'News & Media' })).toBeVisible()
  await expect(page.locator('#menu a[href="/en/services"]')).toHaveCount(1)
  await expect(page.locator('#menu-services')).toHaveCount(0)
  const again = page.getByRole('main').getByRole('button', { name: 'Try again' })
  await expect(again).toBeVisible()
  expect((await page.goto(`${site}/en/news/jinet-unveils-new-brand`))?.status()).toBe(200)
  await expect(again).toBeVisible()

  backend = spawn(process.execPath, ['tests/backend.mjs', String(port + 1)], { stdio: 'ignore' })
  await up(backendUrl)
  await again.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Jinet unveils its new brand identity' })).toBeVisible()
  // The server leaves a failed backend alone for ten seconds.
  const html = async () => (await page.request.get(`${site}/en/news`)).text()
  await expect.poll(async () => /menu-services[\s\S]*first-harvest-west-minya/.test(await html()), { timeout: 25_000 }).toBe(true)
  await page.goto(`${site}/en/news`)
  await expect(page.locator('[data-cards] > li')).toHaveCount(4)

  const stopped = once(backend, 'exit')
  backend.kill()
  await stopped
  await page.goto(`${site}/en/news`)
  await expect(page.locator('[data-cards] > li')).toHaveCount(4)
  await expect(page.locator('#menu-services a')).toHaveCount(6)
})
