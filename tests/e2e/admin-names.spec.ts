import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { signIn } from './admin'

for (const { slug, title, singular, en, ar } of [
  { slug: 'sections', title: 'Sections', singular: 'section', en: 'Agronomy', ar: 'الهندسة الزراعية' },
  { slug: 'locations', title: 'Locations', singular: 'location', en: 'Toshka', ar: 'توشكى' },
]) {
  test(`${slug} can be listed, added, changed and deleted`, async ({ page }) => {
    await signIn(page, `/admin/${slug}`)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByRole('row').filter({ hasText: en }).filter({ hasText: ar })).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    await page.getByRole('button', { name: `Add ${singular}` }).click()
    const dialog = page.getByRole('dialog', { name: `Add ${singular}` })
    await dialog.getByLabel('English name').fill('Test place')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(dialog.getByLabel('Arabic name')).toHaveAccessibleDescription('Please fill this in.')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await dialog.getByLabel('Arabic name').fill('مكان تجريبي')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('row').filter({ hasText: 'Test place' })).toContainText('مكان تجريبي')

    await page.getByRole('button', { name: 'Edit Test place' }).click()
    const edit = page.getByRole('dialog', { name: `Edit ${singular}` })
    await expect(edit.getByLabel('Arabic name')).toHaveValue('مكان تجريبي')
    await edit.getByLabel('English name').fill('Changed place')
    await edit.getByRole('button', { name: 'Save' }).click()
    await expect(edit).toBeHidden()
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: 'Changed place' })).toBeVisible()
    await expect(page.getByText('Test place')).toHaveCount(0)

    await page.getByRole('button', { name: `Delete ${en}` }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('main').getByRole('alert')).toContainText('A career still uses this')
    await page.getByRole('button', { name: 'Delete Changed place' }).click()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('“Changed place” is deleted.')).toBeVisible()
    await page.reload()
    await expect(page.getByRole('row').filter({ hasText: en })).toBeVisible()
    await expect(page.getByText('Changed place')).toHaveCount(0)
  })
}

test('the name pop-up fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/sections')
  await page.getByRole('button', { name: 'Add section' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('Edit and Delete are in view in a narrow window', async ({ page }) => {
  for (const width of [360, 640]) {
    await page.setViewportSize({ width, height: 740 })
    if (width === 360) await signIn(page, '/admin/sections')
    for (const name of ['Edit Agronomy', 'Delete Agronomy']) await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 })
  }
})
