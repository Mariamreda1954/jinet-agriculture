import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { signIn } from './admin'
import { both, choosePhoto, row } from './admin-content'

test('a seventh service is everywhere, and the heading stops saying six', async ({ page }) => {
  await signIn(page, '/admin/services/new')
  await both(page, 'Title', 'Farm Advice', 'استشارات زراعية')
  await both(page, 'Summary', 'Advice for growers.', 'نصائح للمزارعين.')
  await both(page, 'Short text in the list', 'We visit and advise.', 'نزور ونقدم المشورة.')
  await both(page, 'Overview', 'Our team visits.', 'يزور فريقنا.')
  await page.getByRole('button', { name: 'Add question' }).click()
  await both(page, 'Question', 'Is it free?', 'هل هي مجانية؟')
  await both(page, 'Answer', 'The first visit is.', 'الزيارة الأولى مجانية.')
  await choosePhoto(page, 'Main photo')
  await page.getByLabel('State').selectOption({ label: 'Published' })
  await page.getByRole('button', { name: 'Save service' }).click()
  await expect(page.getByRole('row').last()).toContainText('Farm Advice')

  await page.goto('/en')
  await expect(page.locator('#menu a[href="/en/services/farm-advice"]')).toHaveCount(1)
  await expect(page.locator('main [data-services] > li')).toHaveCount(7)
  await expect(page.locator('main [data-services] > li').last()).toContainText('07')
  await page.goto('/en/projects')
  await expect(page.locator('main [data-services] > li').last()).toContainText('Farm Advice')
  await page.goto('/en/services')
  await expect(page.getByRole('heading', { level: 2, name: 'Our services' })).toBeVisible()
  await page.goto('/ar/services')
  await expect(page.getByRole('heading', { level: 2, name: 'خدماتنا' })).toBeVisible()

  await page.goto('/en/services/farm-advice')
  await expect(page.getByRole('heading', { level: 1, name: 'Farm Advice' })).toBeVisible()
  const main = page.getByRole('main')
  for (const name of ['Technologies', 'How we work', 'Benefits']) await expect(main.getByRole('heading', { name })).toHaveCount(0)
  await main.getByText('Is it free?').click()
  await expect(main.locator('details')).toContainText('To confirm')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  await page.goto('/admin/services')
  await page.getByRole('button', { name: 'Delete Farm Advice' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(row(page, 'Farm Advice')).toHaveCount(0)
  await page.goto('/en/services')
  await expect(page.getByRole('heading', { level: 2, name: 'Six services, one chain' })).toBeVisible()
})

test('steps can be added, moved and removed', async ({ page }) => {
  await signIn(page, '/admin/services/soil-enhancement')
  const steps = page.getByRole('group', { name: 'Steps' })
  const titles = () => steps.getByLabel('Step title (English)').evaluateAll((boxes) => boxes.map((box) => (box as HTMLInputElement).value))
  await expect(steps.getByLabel('Step title (English)').first()).toBeVisible()
  const before = await titles()
  await steps.getByRole('button', { name: 'Move step 2 up' }).click()
  expect(await titles()).toEqual([before[1], before[0], ...before.slice(2)])
  await expect(steps.getByRole('listitem', { name: 'Step 1' })).toBeFocused()
  await steps.getByRole('button', { name: 'Remove step 1' }).click()
  expect(await titles()).toEqual([before[0], ...before.slice(2)])
  await steps.getByRole('button', { name: 'Add step' }).click()
  await page.getByRole('button', { name: 'Save service' }).click()
  await expect(steps.getByLabel('Step title (English)').last()).toHaveAccessibleDescription(/Please fill this in/)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await steps.getByRole('button', { name: `Remove step ${before.length}` }).click()
  await page.getByRole('button', { name: 'Save service' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Services' })).toBeVisible()
  await page.goto('/en/services/soil-enhancement')
  await expect(page.locator('main ol.svc > li').first()).toContainText(before[0]!)
})

test('without published services the menu entry is a plain link', async ({ page }) => {
  await signIn(page, '/admin/services')
  await page.getByRole('button', { name: 'Hide Soil Enhancement' }).click()
  await expect(row(page, 'Soil Enhancement')).toContainText('Draft')
  await page.evaluate(() => {
    const store = JSON.parse(localStorage.getItem('jinet-sample')!)
    for (const service of store.content.services) service.state = 'draft'
    localStorage.setItem('jinet-sample', JSON.stringify(store))
  })
  await page.goto('/en/projects')
  await expect(page.locator('#menu a[href="/en/services"]')).toHaveCount(1)
  await expect(page.locator('#menu-services')).toHaveCount(0)
  await expect(page.locator('main [data-services]')).toHaveCount(0)
})

test('the services screens fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/services')
  for (const path of ['/admin/services', '/admin/services/food-processing']) {
    await page.goto(path)
    await expect(page.getByText(/Food Processing|Title \(English\)/i).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})
