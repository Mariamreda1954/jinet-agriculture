import { expect, test, type Page } from '@playwright/test'
import { signIn } from './admin'

const cv = (name = 'my-cv.pdf', size = 20) => ({ name, mimeType: 'application/pdf', buffer: Buffer.alloc(size, 'a') })

async function fill(page: Page) {
  const main = page.getByRole('main')
  await main.getByLabel('Full name').fill('Test Applicant')
  await main.getByLabel('Email').fill('applicant@example.com')
  await main.getByLabel('CV').setInputFiles(cv())
  await main.getByLabel(/I agree/).check()
}

test('jobs can be filtered by section and location', async ({ page }) => {
  await page.goto('/en/careers')
  const jobs = page.locator('[data-jobs] > li')
  await expect(jobs).toHaveCount(4)
  await page.getByLabel('Section').selectOption('Engineering')
  await expect(jobs).toHaveCount(1)
  await page.getByLabel('Location').selectOption('Toshka')
  await expect(page.getByText('No open jobs match')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(jobs).toHaveCount(4)
})

test('an application checks the CV, is sent once and appears first in the admin', async ({ page }) => {
  await page.goto('/en/careers/irrigation-engineer')
  await fill(page)
  const file = page.getByLabel('CV')
  const send = page.getByRole('button', { name: 'Send application' })
  await file.setInputFiles(cv('notes.txt'))
  await send.click()
  await expect(file).toHaveAccessibleDescription(/must be a PDF, DOC or DOCX/)
  await file.setInputFiles(cv('big.pdf', 5 * 1024 * 1024 + 1))
  await expect(file).toHaveAccessibleDescription(/5 MB or smaller/)
  await file.setInputFiles(cv('CV.PDF'))
  await send.dblclick()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Thank you')
  await expect(page).toHaveURL(/irrigation-engineer$/)
  await expect(page.getByLabel('Full name')).toHaveValue('')
  expect(await file.evaluate((input: HTMLInputElement) => input.files!.length)).toBe(0)
  await signIn(page, '/admin/candidates')
  const rows = page.getByRole('row')
  await expect(rows.nth(1)).toContainText('Test Applicant')
  await expect(rows.nth(2)).not.toContainText('Test Applicant')
})

test('a general application needs a position', async ({ page }) => {
  await page.goto('/en/careers')
  await page.getByRole('link', { name: 'Send a general application' }).click()
  await expect(page).toHaveURL(/careers\/apply$/)
  await fill(page)
  await page.getByRole('button', { name: 'Send application' }).click()
  await expect(page.getByLabel('Position')).toHaveAccessibleDescription(/Please fill this in/)
  await page.getByLabel('Position').fill('Accountant')
  await page.getByRole('button', { name: 'Send application' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Thank you')
})

test('closing a job in the admin removes it from the site', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Close Irrigation Engineer' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Irrigation Engineer' })).toContainText('Closed')
  for (const [locale, title] of [['en', 'Irrigation Engineer'], ['ar', 'مهندس ري']] as const) {
    await page.goto(`/${locale}/careers`)
    await expect(page.locator('[data-jobs] > li')).toHaveCount(3)
    await expect(page.locator('[data-jobs]')).not.toContainText(title)
  }
  await page.goto('/en/careers/irrigation-engineer')
  await expect(page.getByText('This job is closed')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send application' })).toHaveCount(0)
})

test('an unknown job says so', async ({ page }) => {
  await page.goto('/en/careers/nothing')
  await expect(page.locator('h1')).toHaveText('This job could not be found')
})
