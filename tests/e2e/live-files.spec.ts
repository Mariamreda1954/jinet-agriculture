import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'

test('the live site sends no demo login, draft or starting content to the browser', async ({ page }) => {
  const scripts = new Map<string, Promise<string>>()
  page.on('response', (response) => { if (new URL(response.url()).pathname.endsWith('.js')) scripts.set(response.url(), response.text()) })
  for (const path of ['/en', '/en/projects', '/en/news', '/en/products/tomatoes', '/en/services/food-processing', '/admin/login', '/admin/projects']) await page.goto(PRODUCTION + path, { waitUntil: 'networkidle' })
  const code = (await Promise.all(scripts.values())).join('\n')
  expect(code.length).toBeGreaterThan(100_000)
  const found = ['jinet-demo', 'admin@jinet.test', 'Raw desert with sandy', 'West Minya', 'unveils its new brand identity', '2026-11-02', 'valencia-oranges', 'Which certifications apply'].filter((text) => code.includes(text))
  expect(found).toEqual([])
})
