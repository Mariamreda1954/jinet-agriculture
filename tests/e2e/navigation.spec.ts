import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

/** Moves on to a link. Safari's test browser on Windows never reaches links with Tab, so there the focus is placed. */
async function tabTo(page: Page, link: Locator, browserName: string) {
  if (browserName === 'webkit') await link.focus()
  else await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
}
const wideOnly = 'the wide menu; phones have their own tests below'

test('switching language keeps the page and its query', async ({ page }) => {
  await page.goto('/en/services?x=1')
  await expect(page.getByRole('link', { name: 'العربية' }).first()).toHaveAttribute('href', '/ar/services?x=1')
  await page.getByRole('link', { name: 'العربية' }).first().click()
  await expect(page).toHaveURL(/\/ar\/services\?x=1$/)
  await page.getByRole('link', { name: 'English' }).first().click()
  await expect(page).toHaveURL(/\/en\/services\?x=1$/)
})

test('switching language works from the first moment', async ({ page }) => {
  for (let i = 0; i < 4; i++) {
    await page.goto('/en/services?x=1')
    await page.getByRole('link', { name: 'العربية' }).first().click()
    await expect(page).toHaveURL(/\/ar\/services/)
  }
})

const bar = (page: Page) => page.getByRole('navigation', { name: 'Main menu' })
const visibleLinks = (page: Page) => bar(page).getByRole('link').filter({ visible: true })
const main = ['Home', 'About Us', 'Services', 'Projects', 'Products']
const lists = {
  'About Us': [['Overview', 'about'], ['Vision, Mission & Values', 'about/vision'], ['Sustainability', 'sustainability'], ['News & Media', 'news'], ['Careers', 'careers']],
  Services: [
    ['Land Reclamation', 'services/land-reclamation'], ['Soil Enhancement', 'services/soil-enhancement'], ['Irrigation Development', 'services/irrigation-development'],
    ['Modern Farming & Cultivation', 'services/modern-farming'], ['Food Processing', 'services/food-processing'], ['Local & International Distribution', 'services/distribution'],
  ],
} as const

test('the menu has five entries and the contact button', async ({ page, isMobile }) => {
  test.skip(isMobile, wideOnly)
  await page.goto('/en')
  await expect(visibleLinks(page)).toHaveText(main)
  await expect(page.getByRole('banner').getByRole('link', { name: 'Get in Touch' }).filter({ visible: true })).toHaveAttribute('href', '/en/contact')
  await expect(page.getByRole('banner')).not.toContainText('Hassan Allam')
})

for (const [name, items] of Object.entries(lists)) {
  test(`the ${name} list opens on hover and by keyboard`, async ({ page, isMobile, browserName }) => {
    test.skip(isMobile, wideOnly)
    await page.goto('/en')
    const list = page.getByRole('list', { name })
    await bar(page).getByRole('link', { name, exact: true }).hover()
    await expect(list.getByRole('link')).toHaveText(items.map(([label]) => label))
    for (const [label, path] of items) await expect(list.getByRole('link', { name: label })).toHaveAttribute('href', `/en/${path}`)
    // The pointer can travel into the list without it closing.
    await list.getByRole('link').last().hover()
    await expect(list).toBeVisible()
    await page.mouse.move(700, 700)
    await expect(list).toBeHidden()

    const toggle = page.getByRole('button', { name: `Show ${name}` })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await tabTo(page, list.getByRole('link').first(), browserName)
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(toggle).toBeFocused()
  })
}

test('only one list is open, and following a link closes it', async ({ page, isMobile }) => {
  test.skip(isMobile, wideOnly)
  await page.goto('/en')
  await page.getByRole('button', { name: 'Show About Us' }).click()
  await expect(page.getByRole('list', { name: 'About Us' })).toBeVisible()
  await page.getByRole('button', { name: 'Show Services' }).click()
  await expect(page.getByRole('list', { name: 'About Us' })).toBeHidden()
  await page.getByRole('list', { name: 'Services' }).getByRole('link', { name: 'Food Processing' }).click()
  await expect(page).toHaveURL(/services\/food-processing$/)
  await expect(page.locator('h1')).toHaveText('Food Processing')
  await page.mouse.move(700, 700)
  await expect(page.getByRole('list', { name: 'Services' })).toBeHidden()
})

test('the entry of the current section is marked', async ({ page, isMobile }) => {
  test.skip(isMobile, wideOnly)
  for (const [path, name] of [['careers', 'About Us'], ['about/vision', 'About Us'], ['services/distribution', 'Services'], ['products/wheat', 'Products']]) {
    await page.goto(`/en/${path}`)
    await expect(bar(page).locator('.here')).toHaveText([name!])
  }
})

test('on a phone the lists open inside the menu', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const [locale, menu, show, last] of [['en', 'Menu', 'Show Services', 'Local & International Distribution'], ['ar', 'القائمة', 'عرض خدماتنا', 'التوزيع المحلي والدولي']] as const) {
    await page.goto(`/${locale}`)
    await page.getByRole('button', { name: menu, exact: true }).click()
    await page.getByRole('button', { name: show }).click()
    const link = page.getByRole('banner').getByRole('link', { name: last })
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await link.click()
    await expect(page).toHaveURL(/services\/distribution$/)
  }
})

test('in the folded menu the lists are white like the menu', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 })
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await page.goto('/en/about')
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('button', { name: 'Show About Us' }).click()
    await expect(page.locator('#menu-about')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.locator('#menu-about').getByRole('link', { name: 'Careers' })).toHaveCSS('color', 'rgb(28, 26, 23)')
    expect((await new AxeBuilder({ page }).include('#menu').analyze()).violations).toEqual([])
  }
})

test('skip to content moves past the menu', async ({ page, browserName }) => {
  await page.goto('/en')
  await tabTo(page, page.getByRole('link', { name: 'Skip to content' }), browserName)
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
  // By keyboard: Safari does not focus a button that is clicked, so there would be nothing to return to.
  await opener.focus()
  await page.keyboard.press('Enter')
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
    for (const width of [768, 1000, 1001, 1100, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(`/${locale}`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${locale} ${width}`).toBeLessThanOrEqual(width)
      const tops = await page.locator('#menu > a, #menu > div > a').evaluateAll((all) => new Set(all.map((a) => Math.round(a.getBoundingClientRect().top)).filter(Boolean)).size)
      const heights = await page.locator('#menu > a, #menu > div > a').evaluateAll((all) => Math.max(...all.map((a) => a.getBoundingClientRect().height)))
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

test('the public site does not link to the admin', async ({ page }) => {
  for (const locale of ['en', 'ar']) {
    await page.goto(`/${locale}`)
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.locator('a[href*="/admin"]')).toHaveCount(0)
  }
})

for (const [path, name] of [['/en/projects', 'Projects'], ['/en', 'Home'], ['/en/services', 'Services']] as const) {
  test(`on a phone, tapping ${name} while on it closes the menu`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(path)
    const link = bar(page).getByRole('link', { name, exact: true })
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await expect(link).toBeVisible()
    await link.click()
    await expect(link).toBeHidden()
  })
}
