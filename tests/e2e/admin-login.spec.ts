import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'
import { signIn } from './admin'

test('wrong details show one general message', async ({ page }) => {
  await page.goto('/admin/login')
  for (const [email, password] of [['admin@jinet.test', 'wrong'], ['nobody@example.com', 'jinet-demo']] as const) {
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('The email or password is not correct.')
  }
})

test('empty details are explained beside the fields', async ({ page }) => {
  await page.goto('/admin/login')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByLabel('Email')).toHaveAccessibleDescription(/email address/)
  await expect(page.getByLabel('Password')).toHaveAccessibleDescription('Please fill this in.')
  await expect(page.getByLabel('Email')).toBeFocused()
})

test('login returns to the page that was asked for', async ({ page }) => {
  await signIn(page, '/admin/candidates')
  await expect(page.getByRole('heading', { level: 1, name: 'Candidates' })).toBeVisible()
})

test('login never leaves the site', async ({ page }) => {
  await page.goto('/admin/login?next=//evil.test')
  await page.getByLabel('Email').fill('admin@jinet.test')
  await page.getByLabel('Password').fill('jinet-demo')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL(/localhost:\d+\/admin\/careers$/)
})

test('logout blocks the way back', async ({ page }) => {
  await signIn(page)
  // A second page, so that there is an admin page to go back to.
  await page.getByRole('link', { name: 'Candidates' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Candidates' })).toBeVisible()
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/\/admin\/login$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fcareers$/)
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log out' })).toHaveCount(0)
})

test('admin opens at careers and is hidden from search engines', async ({ page, request }) => {
  await signIn(page, '/admin/careers')
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/careers$/)
  for (const site of ['', PRODUCTION]) expect(await (await request.get(`${site}/admin/login`)).text()).toMatch(/<meta name="robots" content="noindex/)
})

test('sample details are shown in the demo only', async ({ page }) => {
  await page.goto('/admin/login')
  await expect(page.getByText('jinet-demo')).toBeVisible()
  await expect(page.getByText('Demo: nothing is sent')).toBeVisible()
  await page.goto(`${PRODUCTION}/admin/login`)
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
  await expect(page.getByText('jinet-demo')).toHaveCount(0)
})

test('login and menu have no accessibility problems and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const open of [() => page.goto('/admin/login'), () => signIn(page)]) {
    await open()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target.join(' '))])).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
})

test('the short admin address asks for the login, and leads back to the website', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
  await page.getByRole('link', { name: 'Back to the website' }).click()
  await expect(page).toHaveURL(/\/en$/)
})
