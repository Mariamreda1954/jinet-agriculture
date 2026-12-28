import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { signIn } from './admin'
import { both, choosePhoto } from './admin-content'

const cards = (page: Page) => page.locator('[data-cards] > li')

async function fillProduct(page: Page) {
  await both(page, 'Title', 'Dates', 'تمور')
  await both(page, 'Summary', 'Sweet Medjool dates.', 'تمور مجدول حلوة.')
  await both(page, 'Description', 'Grown in Toshka.', 'تُزرع في توشكى.')
  await page.getByRole('checkbox', { name: 'October' }).check()
  await page.getByRole('checkbox', { name: 'September' }).check()
  await choosePhoto(page, 'Main photo')
  await page.getByLabel('State').selectOption({ label: 'Published' })
}

test('a new product is on the website, and its empty parts leave no heading', async ({ page }) => {
  await signIn(page, '/admin/products/new')
  await fillProduct(page)
  await page.getByRole('button', { name: 'Save product' }).click()
  await expect(page.getByRole('row').last()).toContainText('Dates')

  await page.goto('/en/products?category=fruits')
  await expect(cards(page).last()).toContainText('Dates')
  await page.goto('/en/products/dates')
  await expect(page.getByRole('heading', { level: 1, name: 'Dates' })).toBeVisible()
  await expect(page.getByText('Available in September and October.')).toBeVisible()
  const main = page.getByRole('main')
  for (const name of ['Varieties', 'Packaging', 'Export markets']) await expect(main.getByText(name, { exact: true })).toHaveCount(0)
  await expect(main.locator('.gal')).toHaveCount(0)
  await main.getByRole('link', { name: 'Request a quote' }).click()
  await expect(page.getByLabel('Subject')).toHaveValue(/Dates/)
  await page.goto('/ar/products/dates')
  await expect(page.getByRole('heading', { level: 1, name: 'تمور' })).toBeVisible()
})

test('moving a product changes the order on the website and keeps the focus', async ({ page }) => {
  await signIn(page, '/admin/products')
  const names = () => page.getByRole('row').locator('td:nth-child(2) span:first-child').allTextContents()
  await expect(page.getByRole('row')).toHaveCount(10)
  const [first, second, third] = await names()
  await expect(page.getByRole('button', { name: `Move ${first} up` })).toBeDisabled()
  await page.getByRole('button', { name: `Move ${third} up` }).press('Enter')
  await expect(page.getByRole('status').filter({ hasText: `“${third}” is now 2 of 9.` })).toBeVisible()
  await expect(page.getByRole('button', { name: `Move ${third} up` })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: `“${third}” is now 1 of 9.` })).toBeVisible()
  // It cannot go higher, so the other button is the next useful one.
  await expect(page.getByRole('button', { name: `Move ${third} down` })).toBeFocused()
  expect((await names()).slice(0, 3)).toEqual([third, first, second])
  await page.goto('/en/products')
  await expect(cards(page).first()).toContainText(third!)
})

test('the order cannot be changed while searching', async ({ page }) => {
  await signIn(page, '/admin/products')
  await page.getByRole('searchbox', { name: 'Search titles' }).fill('قمح')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('row')).toHaveCount(2)
  await expect(page.getByText('Clear the search to change the order.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Move Wheat up' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Move Wheat down' })).toBeDisabled()
})

test('a product needs a month, and the form passes accessibility checks on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/products/new')
  await page.getByRole('button', { name: 'Save product' }).click()
  await expect(page.getByRole('group', { name: 'Months available' })).toHaveAccessibleDescription(/.+/)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.goto('/admin/products')
  await expect(page.getByRole('row')).toHaveCount(10)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
