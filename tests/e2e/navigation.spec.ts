import { expect, test } from '@playwright/test'

test('switching language keeps the page and its query', async ({ page }) => {
  await page.goto('/en/services?x=1')
  await page.getByRole('link', { name: 'العربية' }).first().click()
  await expect(page).toHaveURL(/\/ar\/services\?x=1$/)
  await page.getByRole('link', { name: 'English' }).first().click()
  await expect(page).toHaveURL(/\/en\/services\?x=1$/)
})

test('the menu lists the main pages and marks the current one', async ({ page }) => {
  await page.goto('/en/about')
  const menu = page.getByRole('navigation', { name: 'Main menu' })
  await expect(menu.getByRole('link').filter({ visible: true })).toHaveText(['Home', 'About Us', 'Services', 'Projects', 'Products', 'Sustainability', 'News', 'Careers'])
  await expect(menu.locator('[aria-current=page]')).toHaveText('About Us')
  await expect(page.getByRole('banner').getByRole('link', { name: 'Get in Touch' }).filter({ visible: true })).toHaveAttribute('href', '/en/contact')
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

test('the menu bar is white in light and dark mode', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await page.goto('/en')
    await expect(page.getByRole('banner')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  }
})

test('the menu fits on one line at every width', async ({ page }) => {
  for (const locale of ['en', 'ar']) {
    for (const width of [768, 1024, 1101, 1140, 1200, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(`/${locale}`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${locale} ${width}`).toBeLessThanOrEqual(width)
      const tops = await page.locator('#menu a').evaluateAll((all) => new Set(all.map((a) => Math.round(a.getBoundingClientRect().top)).filter(Boolean)).size)
      const heights = await page.locator('#menu a').evaluateAll((all) => Math.max(...all.map((a) => a.getBoundingClientRect().height)))
      expect(tops, `${locale} ${width}`).toBeLessThanOrEqual(1)
      expect(heights, `${locale} ${width}`).toBeLessThan(40)
      const button = await page.locator('.tools .btn').evaluate((e) => e.getBoundingClientRect().height)
      expect(button, `${locale} ${width} button`).toBeLessThan(56)
    }
  }
})

test('the footer links to careers and the legal pages', async ({ page }) => {
  await page.goto('/en')
  const footer = page.getByRole('contentinfo')
  for (const [name, path] of [['Careers', 'careers'], ['Privacy Policy', 'privacy'], ['Terms of Use', 'terms'], ['Cookie Policy', 'cookies']] as const) {
    await expect(footer.getByRole('link', { name })).toHaveAttribute('href', `/en/${path}`)
  }
})
