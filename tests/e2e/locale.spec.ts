import { expect, test } from '@playwright/test'

test('the root address opens English', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
})

test('Arabic pages are right to left', async ({ page }) => {
  await page.goto('/ar')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})

test('unknown pages return 404', async ({ page }) => {
  expect((await page.goto('/en/no-such-page'))?.status()).toBe(404)
})

test('stray addresses with a dot are not found, and never an error', async ({ request }) => {
  for (const path of ['/foo.txt', '/wp-login.php', '/apple-touch-icon.png', '/administrator', '/en/foo.txt', '/wp-content/uploads/a.jpg']) expect((await request.get(path)).status(), path).toBe(404)
  const icon = await request.get('/favicon.ico')
  expect([icon.status(), icon.headers()['content-type']]).toEqual([200, 'image/x-icon'])
})

test('no cookie is set on public pages', async ({ page, context }) => {
  await page.goto('/ar')
  await page.goto('/en/services')
  expect(await context.cookies()).toEqual([])
})
