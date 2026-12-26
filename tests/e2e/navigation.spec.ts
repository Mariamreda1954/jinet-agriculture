import { expect, test } from '@playwright/test'

test('switching language keeps the page and its query', async ({ page }) => {
  await page.goto('/en/services?x=1')
  await page.getByRole('link', { name: 'العربية' }).first().click()
  await expect(page).toHaveURL(/\/ar\/services\?x=1$/)
  await page.getByRole('link', { name: 'English' }).first().click()
  await expect(page).toHaveURL(/\/en\/services\?x=1$/)
})

test('the About menu opens by keyboard and closes with Escape', async ({ page }) => {
  await page.goto('/en')
  const toggle = page.getByRole('button', { name: 'More about Jinet' })
  await toggle.focus()
  await page.keyboard.press('Enter')
  const careers = page.getByRole('banner').getByRole('link', { name: 'Careers' })
  await expect(careers).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(careers).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('skip to content moves past the menu', async ({ page }) => {
  await page.goto('/en')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#content')).toBeFocused()
})

for (const locale of ['en', 'ar']) {
  test(`the ${locale} mobile menu opens, closes with Escape and fits 360 px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(`/${locale}`)
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    expect(await fits()).toBe(true)
    const toggle = page.getByRole('button', { name: locale === 'en' ? 'Menu' : 'القائمة' })
    await toggle.click()
    const link = page.getByRole('banner').getByRole('link', { name: locale === 'en' ? 'Projects' : 'المشروعات' })
    await expect(link).toBeVisible()
    expect(await fits()).toBe(true)
    await page.keyboard.press('Escape')
    await expect(link).toBeHidden()
    await expect(toggle).toBeFocused()
  })
}

test('a dialog keeps focus inside and gives it back on close', async ({ page }) => {
  await page.goto('/en/styleguide')
  const opener = page.getByRole('button', { name: 'Open dialog' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Example dialog' })
  await expect(dialog).toBeVisible()
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest('dialog'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})
