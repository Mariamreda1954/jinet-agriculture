import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PRODUCTION } from '../../playwright.config'

const headings = {
  en: ['Growing Egypt’s future, one feddan at a time.', 'From barren land to global markets.', 'The land reclamation journey', 'Featured projects', 'Fresh from our fields.', 'Sustainability and food security', 'Latest news', 'Let’s grow together'],
  ar: ['نزرع مستقبل مصر، فدانًا بعد فدان.', 'من الأرض القاحلة إلى الأسواق العالمية.', 'رحلة استصلاح الأراضي', 'مشروعات مميزة', 'طازجة من حقولنا.', 'الاستدامة والأمن الغذائي', 'أحدث الأخبار', 'لننمو معًا'],
}

for (const locale of ['en', 'ar'] as const) {
  test.describe(`${locale} homepage`, () => {
    test('has its sections in the agreed order', async ({ page }) => {
      await page.goto(`/${locale}`)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('main h2')).toHaveText(headings[locale])
      const order = await page.locator('main > *').evaluateAll((all) => all.map((e) => e.getAttribute('data-section') ?? e.tagName))
      expect(order.slice(0, 3)).toEqual(['hero', 'figures', 'about'])
      await expect(page.locator('footer')).toBeVisible()
    })

    test('links to the six services, three projects, four products and three articles', async ({ page }) => {
      await page.goto(`/${locale}`)
      for (const [kind, count] of [['services', 6], ['projects', 3], ['products', 4], ['news', 3]] as const) {
        const links = await page.locator(`main a[href^="/${locale}/${kind}/"]`).evaluateAll((all) => new Set(all.map((a) => a.getAttribute('href'))).size)
        expect(links, kind).toBe(count)
      }
      await expect(page.locator('main [data-step]')).toHaveCount(7)
    })

    test('has no accessibility problems', async ({ page }) => {
      await page.goto(`/${locale}`)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target.join(' '))])).toEqual([])
    })

    test('fits a 360 px screen', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 })
      await page.goto(`/${locale}`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    })

    test('marks unconfirmed figures in preview', async ({ page }) => {
      await page.goto(`/${locale}`)
      await expect(page.locator('[data-section=figures]')).toContainText(locale === 'en' ? 'To confirm' : 'قيد التأكيد')
    })

    test('hides everything unconfirmed in production', async ({ page }) => {
      await page.goto(`${PRODUCTION}/${locale}`)
      await expect(page.locator('main h2')).toHaveText(headings[locale])
      await expect(page.locator('[data-section=figures]')).toHaveCount(0)
      const text = await page.locator('body').innerText()
      expect(text).not.toMatch(/To confirm|قيد التأكيد|12,000|150,000|feddans? reclaimed|5,000|2026-|November|نوفمبر/)
    })
  })
}

test('Arabic is never slanted and English headlines always are', async ({ page }) => {
  await page.goto('/ar')
  const slanted = await page.locator('body *').evaluateAll((all) => all.filter((e) => getComputedStyle(e).fontStyle !== 'normal').map((e) => e.outerHTML.slice(0, 80)))
  expect(slanted).toEqual([])
  await page.goto('/en')
  for (const style of await page.locator('h1, h2, h3').evaluateAll((all) => all.map((e) => getComputedStyle(e).fontStyle))) expect(style).toBe('italic')
})
