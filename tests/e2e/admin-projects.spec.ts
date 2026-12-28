import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'
import { signIn } from './admin'
import { both, choosePhoto, row } from './admin-content'

const NAME = 'West Minya Reclamation Project'

test('a published project gets its card and page in both languages', async ({ page }) => {
  await page.goto('/en/projects')
  await expect(page.getByRole('heading', { name: 'Details to come' })).toBeVisible()
  await signIn(page, '/admin/projects')
  await page.getByRole('button', { name: `Publish ${NAME}` }).click()
  await expect(row(page, NAME)).toContainText('Published')
  await expect(page.getByRole('status').filter({ hasText: 'is now published' })).toBeVisible()

  await page.goto('/en/projects')
  await expect(page.getByRole('heading', { name: 'Details to come' })).toHaveCount(0)
  await page.getByRole('link', { name: NAME }).click()
  const main = page.getByRole('main')
  await expect(page.getByRole('heading', { level: 1, name: NAME })).toBeVisible()
  for (const text of ['Minya', 'Completed', '5,000 feddans', '2021', '350', 'Challenge', 'Solution', 'Result', 'Before', 'After']) await expect(main).toContainText(text)
  await expect(main.getByText('To confirm')).toHaveCount(3)
  await expect(main.getByRole('link', { name: 'Land Reclamation' })).toHaveAttribute('href', '/en/services/land-reclamation')
  for (const theme of ['light', 'dark']) {
    await page.evaluate((name) => { document.documentElement.dataset.theme = name }, theme)
    expect((await new AxeBuilder({ page }).analyze()).violations, theme).toEqual([])
  }
  await page.setViewportSize({ width: 360, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.goto('/ar/projects/west-minya-reclamation')
  await expect(page.getByRole('heading', { level: 1, name: 'مشروع استصلاح غرب المنيا' })).toBeVisible()
  await expect(main).toContainText('المنيا')
})

test('a project survives the deletion of its services', async ({ page }) => {
  await signIn(page, '/admin/services')
  for (const name of ['Land Reclamation', 'Irrigation Development']) {
    await page.getByRole('button', { name: `Delete ${name}` }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(row(page, name)).toHaveCount(0)
  }
  await page.goto('/admin/projects/west-minya-reclamation')
  await page.getByLabel('State').selectOption({ label: 'Published' })
  await page.getByRole('button', { name: 'Save project' }).click()
  await expect(row(page, NAME)).toContainText('Published')
  await page.goto('/en/projects/west-minya-reclamation')
  await expect(page.getByRole('heading', { level: 1, name: NAME })).toBeVisible()
  await expect(page.getByRole('main').getByText('Services', { exact: true })).toHaveCount(0)
})

test('a small project can be added without any optional part', async ({ page }) => {
  await signIn(page, '/admin/projects/new')
  await both(page, 'Title', 'Small Farm', 'مزرعة صغيرة')
  await page.getByLabel('Governorate').selectOption({ label: 'Fayoum' })
  for (const name of ['Challenge', 'Solution', 'Result']) await both(page, name, `${name} text`, 'نص')
  await page.getByLabel('Year', { exact: true }).fill('soon')
  await choosePhoto(page, 'Main photo')
  await choosePhoto(page, 'Before')
  await page.getByLabel('State').selectOption({ label: 'Published' })
  await page.getByRole('button', { name: 'Save project' }).click()
  await expect(page.getByLabel('Year', { exact: true })).toHaveAccessibleDescription(/number/i)
  await expect(page.getByRole('button', { name: 'Choose photo: After' })).toHaveAccessibleDescription(/photo/i)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.getByLabel('Year', { exact: true }).fill('')
  await page.getByRole('button', { name: 'Remove photo: Before' }).click()
  await page.getByRole('button', { name: 'Save project' }).click()
  await expect(page.getByRole('row').last()).toContainText('Small Farm')
  await page.goto('/en/projects/small-farm')
  const main = page.getByRole('main')
  await expect(main).toContainText('Fayoum')
  for (const text of ['Services', 'Crops', 'Irrigation', 'Size', 'Year', 'Jobs created', 'Before and after']) await expect(main.getByText(text, { exact: true })).toHaveCount(0)
})

test('the projects screens fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/projects')
  for (const path of ['/admin/projects', '/admin/projects/west-minya-reclamation']) {
    await page.goto(path)
    await expect(page.getByText(/West Minya|Title \(English\)/).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})

test('the live site keeps draft projects to itself', async ({ request }) => {
  expect((await request.get(`${PRODUCTION}/en/projects/west-minya-reclamation`)).status()).toBe(404)
  expect(await (await request.get(`${PRODUCTION}/en/projects`)).text()).toContain('Details to come')
})
