import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'
import { signIn } from './admin'
import { both, choosePhoto, row, upload } from './admin-content'

const cards = (page: Page) => page.locator('[data-cards] > li')

async function fillArticle(page: Page) {
  await both(page, 'Title', 'New Wells in Toshka', 'آبار جديدة في توشكى')
  await page.getByLabel('Category').selectOption({ label: 'Projects' })
  await page.getByLabel('Date', { exact: true }).fill('2026-12-01')
  await both(page, 'Summary', 'Four wells are ready.', 'أربع آبار جاهزة.')
  await both(page, 'Article', 'First paragraph.\n\nSecond paragraph.', 'الفقرة الأولى.\nالفقرة الثانية.')
}

test('an article goes from the form to the website, and off it again', async ({ page }) => {
  await signIn(page, '/admin/news')
  await page.getByRole('link', { name: 'Add article' }).click()
  await fillArticle(page)
  await upload(page, 'Photo', 'A new well', 'بئر جديدة')
  await page.getByRole('button', { name: 'Save article' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'saved' })).toBeVisible()
  // The newest date comes first.
  await expect(page.getByRole('row').nth(1)).toContainText('New Wells in Toshka')
  await expect(page.getByRole('row').nth(1)).toContainText('Draft')

  await page.goto('/en/news/new-wells-in-toshka')
  await expect(page.getByRole('heading', { level: 1, name: 'This field is empty.' })).toBeVisible()

  await page.goto('/admin/news')
  await page.getByRole('button', { name: 'Publish New Wells in Toshka' }).click()
  await expect(page.getByRole('button', { name: 'Hide New Wells in Toshka' })).toBeVisible()
  await page.goto('/en/news')
  await expect(cards(page).first()).toContainText('New Wells in Toshka')
  await expect(cards(page).first().getByRole('img', { name: 'A new well' })).toHaveAttribute('src', /^blob:/)
  await expect(cards(page).first()).toContainText('To confirm')
  await cards(page).first().getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1, name: 'New Wells in Toshka' })).toBeVisible()
  await expect(page.locator('article p').filter({ hasText: /paragraph\.$/ })).toHaveText(['First paragraph.', 'Second paragraph.'])
  await page.goto('/ar/news')
  await expect(cards(page).first()).toContainText('آبار جديدة في توشكى')
  await expect(cards(page).first().getByRole('img', { name: 'بئر جديدة' })).toBeVisible()

  await page.goto('/admin/news')
  await page.getByRole('button', { name: 'Hide New Wells in Toshka' }).click()
  await expect(row(page, 'New Wells in Toshka')).toContainText('Draft')
  await page.goto('/en/news')
  await expect(cards(page)).toHaveCount(4)
  await expect(page.getByRole('main')).not.toContainText('New Wells in Toshka')
})

test('mistakes in an article are explained beside the field', async ({ page }) => {
  await signIn(page, '/admin/news/new')
  await fillArticle(page)
  await page.getByLabel('Title (Arabic)').fill('')
  await page.getByLabel('Article (Arabic)').fill('سطر واحد')
  await page.getByRole('button', { name: 'Save article' }).click()
  await expect(page.getByLabel('Title (Arabic)')).toBeFocused()
  await expect(page.getByLabel('Title (Arabic)')).toHaveAccessibleDescription(/Please fill this in/)
  await expect(page.getByLabel('Article (Arabic)')).toHaveAccessibleDescription(/as many lines here as in English/i)
  await expect(page.getByRole('button', { name: 'Choose photo: Photo' })).toHaveAccessibleDescription(/photo/i)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('a photo needs a description, and only pictures are accepted', async ({ page }) => {
  await signIn(page, '/admin/news/new')
  await page.getByRole('button', { name: 'Choose photo: Photo' }).click()
  const picker = page.getByRole('dialog', { name: 'Choose photo' })
  await picker.getByRole('button', { name: 'Add this photo' }).click()
  await expect(picker.getByLabel('Photo', { exact: true })).toHaveAccessibleDescription(/Choose a photo/)
  await expect(picker.getByLabel('Description (English)')).toHaveAccessibleDescription(/Please fill this in/)
  await expect(picker.getByLabel('Description (Arabic)')).toHaveAccessibleDescription(/Please fill this in/)
  await picker.getByLabel('Photo', { exact: true }).setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('no') })
  await picker.getByLabel('Description (English)').fill('x')
  await picker.getByLabel('Description (Arabic)').fill('س')
  await picker.getByRole('button', { name: 'Add this photo' }).click()
  await expect(picker.getByLabel('Photo', { exact: true })).toHaveAccessibleDescription(/JPEG, PNG or WebP picture/)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(picker).toHaveCount(0)
  await choosePhoto(page, 'Photo')
  await expect(page.getByRole('button', { name: 'Change photo: Photo' })).toBeVisible()
})

test('deleting an article asks first and names it', async ({ page }) => {
  await signIn(page, '/admin/news')
  await page.getByRole('button', { name: 'Delete Jinet unveils its new brand identity' }).click()
  const ask = page.getByRole('dialog', { name: 'Delete “Jinet unveils its new brand identity”?' })
  await expect(ask).toContainText('cannot be undone')
  await expect(ask).toContainText('hide it instead')
  await ask.getByRole('button', { name: 'Keep it' }).click()
  await expect(row(page, 'Jinet unveils its new brand identity')).toBeVisible()
  await page.getByRole('button', { name: 'Delete Jinet unveils its new brand identity' }).click()
  await ask.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'is deleted' })).toBeVisible()
  await expect(row(page, 'Jinet unveils its new brand identity')).toHaveCount(0)
  await page.goto('/en/news/jinet-unveils-new-brand')
  await expect(page.getByRole('heading', { level: 1, name: 'This field is empty.' })).toBeVisible()
})

test('an edited article keeps its address, and a confirmed date loses its label', async ({ page }) => {
  await signIn(page, '/admin/news')
  await page.getByRole('link', { name: 'Edit Jinet unveils its new brand identity' }).click()
  await expect(page.getByText('/news/jinet-unveils-new-brand')).toBeVisible()
  await page.getByLabel('Title (English)').fill('A new look for Jinet')
  await page.getByLabel('Confirmed by Jinet: Date').check()
  await page.getByRole('button', { name: 'Save article' }).click()
  await expect(row(page, 'A new look for Jinet')).toBeVisible()
  await page.goto('/en/news/jinet-unveils-new-brand')
  await expect(page.getByRole('heading', { level: 1, name: 'A new look for Jinet' })).toBeVisible()
  await expect(page.locator('article .meta')).toContainText('2 November 2026')
  await expect(page.locator('article .meta')).not.toContainText('To confirm')
})

test('a half-written article is still there after Back', async ({ page }) => {
  await signIn(page, '/admin/news')
  await page.getByRole('link', { name: 'Add article' }).click()
  await page.getByLabel('Title (English)').fill('Half written')
  await choosePhoto(page, 'Photo')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: 'News' })).toBeVisible()
  await page.getByRole('link', { name: 'Add article' }).click()
  await page.getByRole('button', { name: 'Use the draft' }).click()
  await expect(page.getByLabel('Title (English)')).toHaveValue('Half written')
  await expect(page.getByRole('button', { name: 'Change photo: Photo' })).toBeVisible()
})

test('news screens pass accessibility checks and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/news')
  for (const [path, name] of [['/admin/news', 'News'], ['/admin/news/new', 'Add article']] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect(page.getByText(/Jinet unveils|Title \(English\)/).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})

test('unknown admin addresses and items say so', async ({ page }) => {
  await signIn(page, '/admin/news/nope')
  await expect(page.getByText('This could not be found.')).toBeVisible()
  for (const path of ['/admin/nothing', '/admin/nothing/new', '/admin/nothing/1']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: /not found|not be found/i })).toBeVisible()
  }
})

test('the live site shows the articles without dates that nobody confirmed', async ({ page, request }) => {
  await page.goto(`${PRODUCTION}/en/news`)
  await expect(cards(page)).toHaveCount(4)
  await expect(page.locator('main time')).toHaveCount(0)
  await expect(page.getByRole('main')).not.toContainText('To confirm')
  expect(await (await request.get(`${PRODUCTION}/en/news`)).text()).not.toContain('2026-11-02')
  expect((await request.get(`${PRODUCTION}/en/news/nothing`)).status()).toBe(404)
})
