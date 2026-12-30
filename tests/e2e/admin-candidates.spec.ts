import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { signIn } from './admin'

const rows = (page: Page) => page.getByRole('row')

test('45 candidates fill three pages, newest first', async ({ page }) => {
  await signIn(page, '/admin/candidates')
  await expect(rows(page)).toHaveCount(21)
  const first = rows(page).nth(1)
  for (const text of ['Amira Sample', 'Senior Agronomist', 'amira.sample@example.com', '01000000001', '20 Dec 2026']) await expect(first).toContainText(text)
  await expect(page.getByText('Page 1 of 3')).toBeVisible()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByText('Page 2 of 3').waitFor()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText('Page 3 of 3')).toBeVisible()
  await expect(rows(page)).toHaveCount(6)
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled()
})

test('filtering by career starts again at page 1', async ({ page }) => {
  await signIn(page, '/admin/candidates?page=3')
  await expect(rows(page)).toHaveCount(6)
  await page.getByLabel('Career').selectOption({ label: 'General application' })
  await expect(rows(page)).toHaveCount(8)
  await expect(rows(page).nth(1)).toContainText('Farm accountant')
  await expect(page).toHaveURL(/\/admin\/candidates\?careerId=general$/)
  await page.getByLabel('Career').selectOption({ label: 'Irrigation Engineer' })
  await expect(rows(page).nth(1)).toContainText('Irrigation Engineer')
  await page.reload()
  await expect(page.getByLabel('Career')).toHaveValue('irrigation-engineer')
})

test('search matches names and emails', async ({ page }) => {
  await signIn(page, '/admin/candidates?page=2')
  for (const [words, count] of [['amira', 4], ['ZIAD.DEMO@', 2]] as const) {
    await page.getByRole('searchbox', { name: 'Search names and emails' }).fill(words)
    await page.keyboard.press('Enter')
    await expect(rows(page)).toHaveCount(count)
  }
  await page.getByRole('searchbox').fill('nobody at all')
  await page.keyboard.press('Enter')
  await expect(page.getByText('No candidates found.')).toBeVisible()
})

test('a candidate shows every detail and the CV keeps its name', async ({ page }) => {
  await signIn(page, '/admin/candidates')
  await page.getByRole('link', { name: 'Amira Sample' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Amira Sample' })).toBeVisible()
  await expect(page.getByText('This is a sample application for the demo.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'amira.sample@example.com' })).toHaveAttribute('href', 'mailto:amira.sample@example.com')
  const waiting = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download CV' }).click()
  const download = await waiting
  expect(download.suggestedFilename()).toBe('Amira-Sample-CV.pdf')
  expect((await readFile(await download.path())).subarray(0, 5).toString()).toBe('%PDF-')
})

test('a candidate can be deleted, also the last one of a page', async ({ page }) => {
  await signIn(page, '/admin/candidates')
  await page.getByRole('button', { name: 'Delete Amira Sample' }).first().click()
  const ask = page.getByRole('dialog', { name: 'Delete “Amira Sample”?' })
  await expect(ask).toContainText('CV')
  await ask.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('“Amira Sample” is deleted.')).toBeVisible()
  await page.goto('/admin/candidates/sample-1')
  await expect(page.getByText('This could not be found.')).toBeVisible()

  await page.evaluate(() => {
    const store = JSON.parse(localStorage.getItem('jinet-sample')!)
    localStorage.setItem('jinet-sample', JSON.stringify({ ...store, applications: store.applications.slice(0, 21) }))
  })
  await page.goto('/admin/candidates?page=2')
  await expect(rows(page)).toHaveCount(2)
  await page.getByRole('button', { name: /^Delete / }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(rows(page)).toHaveCount(21)
  await expect(page.getByText(/is deleted\.$/)).toBeVisible()
})

test('an ended session during a download leads to login and back', async ({ page }) => {
  await signIn(page, '/admin/candidates/sample-1')
  await expect(page.getByRole('button', { name: 'Download CV' })).toBeVisible()
  await page.evaluate(() => localStorage.removeItem('jinet-sample-session'))
  await page.getByRole('button', { name: 'Download CV' }).click()
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fcandidates%2Fsample-1$/)
})

test('a failed download says so', async ({ page }) => {
  await page.route('**/sample/cv.pdf', (route) => route.abort())
  await signIn(page, '/admin/candidates/sample-1')
  await page.getByRole('button', { name: 'Download CV' }).click()
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Download CV' })).toBeEnabled()
})

test('candidate pages pass accessibility checks and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await signIn(page, '/admin/candidates')
  for (const path of ['/admin/candidates', '/admin/candidates/sample-1']) {
    await page.goto(path)
    await expect(page.getByText('Amira Sample').first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
})
