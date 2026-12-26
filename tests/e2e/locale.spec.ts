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
