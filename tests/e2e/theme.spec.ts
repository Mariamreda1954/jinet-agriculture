import { expect, test, type Page } from '@playwright/test'

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(243, 242, 239)'
const DARK = 'rgb(16, 42, 27)'

test('follows the device until the visitor chooses', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/en')
  expect(await background(page)).toBe(DARK)
  await page.getByRole('button', { name: 'Switch light or dark mode' }).click()
  expect(await background(page)).toBe(LIGHT)
})

test('the choice stays on other pages, after a reload and in Arabic', async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/en')
  expect(await background(page)).toBe(LIGHT)
  await page.getByRole('button', { name: 'Switch light or dark mode' }).click()
  expect(await background(page)).toBe(DARK)
  if (isMobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('banner').getByRole('link', { name: 'Services', exact: true }).click()
  await expect(page).toHaveURL(/\/en\/services$/)
  expect(await background(page)).toBe(DARK)
  await page.reload()
  expect(await background(page)).toBe(DARK)
  await page.getByRole('link', { name: 'العربية' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  expect(await background(page)).toBe(DARK)
})

test('the admin stays light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/admin/login')
  expect(await background(page)).toBe('rgb(255, 255, 255)')
})
