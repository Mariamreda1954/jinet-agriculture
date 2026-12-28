import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'
import { articles } from '../../src/content/news'
import { products } from '../../src/content/products'
import { services } from '../../src/content/services'

test('every service, product and article opens in both languages', async ({ request }) => {
  const paths = [...services.map((s) => `services/${s.slug}`), ...products.map((p) => `products/${p.slug}`), ...articles.map((a) => `news/${a.slug}`)]
  const answers = await Promise.all(paths.flatMap((path) => ['en', 'ar'].map(async (locale) => [`/${locale}/${path}`, (await request.get(`/${locale}/${path}`)).status()] as const)))
  expect(answers.filter(([, status]) => status !== 200)).toEqual([])
  // The demo looks in the browser as well, so there only the text says it.
  for (const path of ['services/nothing', 'products/nothing', 'news/nothing']) expect((await request.get(`${PRODUCTION}/en/${path}`)).status(), path).toBe(404)
})

for (const [path, name, all, some] of [['products', 'Vegetables', 9, 4], ['news', 'Company News', 4, 2]] as const) {
  test(`${path} can be filtered, and the choice survives a reload`, async ({ page }) => {
    await page.goto(`/en/${path}`)
    const cards = page.locator('[data-cards] > li')
    await expect(cards).toHaveCount(all)
    await page.getByRole('main').getByRole('link', { name, exact: true }).click()
    await expect(cards).toHaveCount(some)
    await page.reload()
    await expect(cards).toHaveCount(some)
    await page.getByRole('main').getByRole('link', { name: 'All', exact: true }).click()
    await expect(cards).toHaveCount(all)
  })
}

test('the season is written in words, not only in colour', async ({ page }) => {
  await page.goto('/en/products/wheat')
  const months = page.getByRole('list', { name: 'Season' }).getByRole('listitem')
  await expect(months).toHaveCount(12)
  await expect(months.nth(3)).toContainText('available')
  await expect(months.nth(0)).toContainText('not available')
})

test('answers that Jinet has not confirmed are marked in preview and hidden in production', async ({ page }) => {
  await page.goto('/en/services/food-processing')
  await expect(page.getByText('Which certifications apply?')).toBeVisible()
  await expect(page.getByRole('main')).toContainText('To confirm')
  await page.goto(`${PRODUCTION}/en/services/food-processing`)
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByText('Which certifications apply?')).toHaveCount(0)
})
