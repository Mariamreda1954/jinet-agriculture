import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { signIn } from './admin'

const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text })
const list = (page: Page) => page.getByRole('heading', { level: 1, name: 'Careers' })

async function fillCareer(page: Page) {
  await page.getByLabel('Title (English)').fill('Drone Pilot')
  await page.getByLabel('Title (Arabic)').fill('طيار مسيّرات')
  for (const name of ['Responsibilities', 'Skills', 'Qualifications']) {
    await page.getByLabel(`${name} (English)`).fill('First line\n\n  Second line  ')
    await page.getByLabel(`${name} (Arabic)`).fill('السطر الأول\nالسطر الثاني')
  }
  await page.getByLabel('Section').selectOption({ label: 'Engineering' })
  await page.getByLabel('Location').selectOption({ label: 'Toshka' })
  await page.getByLabel('Type').selectOption({ label: 'Part time' })
}

test('a new career appears first, and editing keeps its values', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'Add career' }).click()
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(page.getByLabel('Title (English)')).toBeFocused()
  await expect(page.getByLabel('Title (Arabic)')).toHaveAccessibleDescription(/Please fill this in/)
  await expect(page.getByLabel('Skills (Arabic)')).toHaveAccessibleDescription(/Add at least one line/)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

  await fillCareer(page)
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(list(page)).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'saved' })).toBeVisible()
  const first = page.getByRole('row').nth(1)
  for (const text of ['Drone Pilot', 'طيار مسيّرات', 'Engineering', 'Toshka', 'Part time', 'Open']) await expect(first).toContainText(text)

  await page.getByRole('link', { name: 'Drone Pilot' }).click()
  await expect(page.getByLabel('Skills (English)')).toHaveValue('First line\nSecond line')
  await expect(page.getByLabel('Title (Arabic)')).toHaveValue('طيار مسيّرات')
  await expect(page.getByLabel('Title (Arabic)')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByLabel('Section')).toHaveValue('engineering')
  await page.getByLabel('Title (English)').fill('Senior Drone Pilot')
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(row(page, 'Senior Drone Pilot')).toContainText('Part time')
})

test('a career saved in the admin is on the website', async ({ page }) => {
  await signIn(page, '/admin/careers/new')
  await fillCareer(page)
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(row(page, 'Drone Pilot')).toBeVisible()

  const opened = page.waitForEvent('popup')
  await page.getByRole('link', { name: 'View website' }).click()
  const site = await opened
  await expect(site).toHaveURL(/\/en$/)
  await site.goto('/en/careers')
  await expect(site.getByRole('main').getByText('Drone Pilot')).toBeVisible()
  await site.goto('/ar/careers')
  await expect(site.getByRole('main').getByText('طيار مسيّرات')).toBeVisible()
  await expect(list(page)).toBeVisible()
})

test('a career can be closed and reopened', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Close Irrigation Engineer' }).click()
  await expect(row(page, 'Irrigation Engineer')).toContainText('Closed')
  await page.reload()
  await page.getByRole('button', { name: 'Reopen Irrigation Engineer' }).click()
  await expect(row(page, 'Irrigation Engineer')).toContainText('Open')
})

test('a deleted career leaves the website, and its candidates stay', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Delete Senior Agronomist' }).click()
  const ask = page.getByRole('dialog', { name: 'Delete “Senior Agronomist”?' })
  await expect(ask).toContainText('close it instead')
  await ask.getByRole('button', { name: 'Keep it' }).click()
  await expect(row(page, 'Senior Agronomist')).toBeVisible()
  await page.getByRole('button', { name: 'Delete Senior Agronomist' }).click()
  await ask.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('“Senior Agronomist” is deleted.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Senior Agronomist' })).toHaveCount(0)
  await page.goto('/admin/candidates')
  await expect(row(page, 'Amira Sample').first()).toContainText('Senior Agronomist')
  await page.goto('/en/careers')
  await expect(page.locator('[data-jobs] > li')).toHaveCount(3)
})

test('search finds English and Arabic titles', async ({ page }) => {
  await signIn(page)
  for (const [words, found] of [['irrigation', 'Irrigation Engineer'], ['مشرف', 'Pack-House Supervisor']] as const) {
    await page.getByRole('searchbox', { name: 'Search titles' }).fill(words)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('row')).toHaveCount(2)
    await expect(row(page, found)).toBeVisible()
  }
  await page.getByRole('searchbox').fill('zzz')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByText('No careers found.')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('searchbox')).toHaveValue('zzz')
})

test('leaving with unsaved changes asks first', async ({ page }) => {
  await signIn(page, '/admin/careers/senior-agronomist')
  await expect(page.getByLabel('Title (English)')).toHaveValue('Senior Agronomist')
  await page.getByLabel('Title (English)').fill('Changed')
  await page.getByRole('link', { name: 'Candidates' }).click()
  const ask = page.getByRole('dialog', { name: 'Leave without saving?' })
  await ask.getByRole('button', { name: 'Keep editing' }).click()
  await expect(page.getByLabel('Title (English)')).toHaveValue('Changed')

  // Closing the tab brings up the browser's own question.
  const question = page.waitForEvent('dialog')
  void page.close({ runBeforeUnload: true })
  const dialog = await question
  expect(dialog.type()).toBe('beforeunload')
  await dialog.dismiss()

  await page.getByRole('link', { name: 'Candidates' }).click()
  await ask.getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Candidates' })).toBeVisible()
  await page.goto('/admin/careers/senior-agronomist')
  await expect(page.getByLabel('Title (English)')).toHaveValue('Senior Agronomist')
  await expect(page.getByRole('button', { name: 'Use the draft' })).toHaveCount(0)
})

test('nothing is asked when nothing changed', async ({ page }) => {
  await signIn(page, '/admin/careers/new')
  await expect(page.getByLabel('Title (English)')).toBeVisible()
  await page.getByRole('link', { name: 'Candidates' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Candidates' })).toBeVisible()
})

test('an ended session keeps the work as a draft', async ({ page }) => {
  await signIn(page, '/admin/careers/new')
  await fillCareer(page)
  await page.evaluate(() => localStorage.removeItem('jinet-sample-session'))
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fcareers%2Fnew$/)
  await page.getByLabel('Email').fill('admin@jinet.test')
  await page.getByLabel('Password').fill('jinet-demo')
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('button', { name: 'Use the draft' }).click()
  await expect(page.getByLabel('Title (English)')).toHaveValue('Drone Pilot')
  await expect(page.getByLabel('Location')).toHaveValue('toshka')
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(row(page, 'Drone Pilot')).toBeVisible()
  await page.goto('/admin/careers/new')
  await expect(page.getByLabel('Title (English)')).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Use the draft' })).toHaveCount(0)
})

test('the browser Back button loses nothing', async ({ page }) => {
  await signIn(page)
  await page.getByRole('link', { name: 'Add career' }).click()
  await page.getByLabel('Title (English)').fill('Half')
  await page.getByLabel('Title (English)').fill('Half written')
  await page.goBack()
  await expect(list(page)).toBeVisible()
  await page.getByRole('link', { name: 'Add career' }).click()
  await page.getByRole('button', { name: 'Use the draft' }).click()
  await expect(page.getByLabel('Title (English)')).toHaveValue('Half written')
})

test('an older draft is settled before anything new is typed', async ({ page }) => {
  await signIn(page, '/admin/careers/new')
  await page.getByLabel('Title (English)').fill('Older draft')
  await page.goBack()
  await page.goto('/admin/careers/new')
  await expect(page.getByRole('button', { name: 'Use the draft' })).toBeVisible()
  await expect(page.getByLabel('Title (English)')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Save career' })).toBeDisabled()
  await page.getByRole('button', { name: 'Discard it' }).click()
  await fillCareer(page)
  await page.getByRole('button', { name: 'Save career' }).click()
  await expect(row(page, 'Drone Pilot')).toBeVisible()
  await page.goto('/admin/careers/new')
  await expect(page.getByLabel('Title (English)')).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Use the draft' })).toHaveCount(0)
})

test('without sections the form links to where they are made', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Close Irrigation Engineer' }).click()
  await expect(row(page, 'Irrigation Engineer')).toContainText('Closed')
  await page.evaluate(() => {
    const store = JSON.parse(localStorage.getItem('jinet-sample')!)
    localStorage.setItem('jinet-sample', JSON.stringify({ ...store, careers: [], sections: [] }))
  })
  await page.goto('/admin/careers/new')
  await expect(page.getByRole('main').getByRole('link', { name: 'Add a section first' })).toHaveAttribute('href', '/admin/sections')
})

test('a career that does not exist says so', async ({ page }) => {
  await signIn(page, '/admin/careers/nope')
  await expect(page.getByText('This could not be found.')).toBeVisible()
})

test('careers pages pass accessibility checks and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page)
  for (const path of ['/admin/careers', '/admin/careers/senior-agronomist']) {
    await page.goto(path)
    await expect(page.getByText(/Senior Agronomist|Title \(English\)/).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})
