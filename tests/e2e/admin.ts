import { expect, type Page } from '@playwright/test'

export async function signIn(page: Page, to = '/admin/careers') {
  await page.goto(to)
  await page.getByLabel('Email').fill('admin@jinet.test')
  await page.getByLabel('Password').fill('jinet-demo')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL(new RegExp(`${to.replace(/[?]/g, '\\?')}$`))
}
