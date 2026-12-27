import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { articles } from '../../src/content/news'
import { products } from '../../src/content/products'
import { services } from '../../src/content/services'
import { PRODUCTION } from '../../playwright.config'

/** Every public page and its headings, in order. The first five pages come from docs/sources/mockup.html. */
const cta = { en: 'Let’s talk about land, water and food.', ar: 'لنتحدث عن الأرض والمياه والغذاء.' }
const pages = [
  {
    path: '', h1: { en: 'A fully fledged operation across the Egyptian culture.', ar: 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها.' },
    h2: {
      en: ['Committed to Sustainability, Premium Quality, and Authenticity', 'Exemplifying excellence and superiority in every aspect', 'Making farmland where there was none', cta.en],
      ar: ['ملتزمون بالاستدامة والجودة الفائقة والأصالة', 'نموذج للتميز والتفوق في كل جانب', 'نصنع أرضًا زراعية حيث لم تكن', cta.ar],
    },
  },
  {
    path: '/about', h1: { en: 'About Us', ar: 'من نحن' },
    h2: {
      en: ['Land use, transformed', 'A fully fledged operation across the Egyptian culture', 'Exemplifying excellence and superiority in every aspect', 'Three commitments', cta.en],
      ar: ['نغيّر طريقة استخدام الأرض', 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها', 'نموذج للتميز والتفوق في كل جانب', 'ثلاثة التزامات', cta.ar],
    },
  },
  {
    path: '/services', h1: { en: 'Services', ar: 'خدماتنا' },
    h2: { en: ['Six services, one chain', 'Fruits and vegetables', cta.en], ar: ['ست خدمات في سلسلة واحدة', 'فواكه وخضروات', cta.ar] },
  },
  {
    path: '/projects', h1: { en: 'Projects', ar: 'المشروعات' },
    h2: { en: ['From land to market', 'Details to come', cta.en], ar: ['من الأرض إلى السوق', 'التفاصيل قريبًا', cta.ar] },
  },
  {
    path: '/about/vision', h1: { en: 'Vision, Mission & Values', ar: 'الرؤية والرسالة والقيم' },
    h2: { en: ['Our vision', 'Our mission', 'Our values', cta.en], ar: ['رؤيتنا', 'رسالتنا', 'قيمنا', cta.ar] },
  },
  {
    path: '/services/land-reclamation', h1: { en: 'Land Reclamation', ar: 'استصلاح الأراضي' },
    h2: { en: ['Overview', 'Technologies', 'How we work', 'Benefits', 'Questions and answers', cta.en], ar: ['نظرة عامة', 'التقنيات', 'كيف نعمل', 'الفوائد', 'أسئلة وأجوبة', cta.ar] },
  },
  {
    path: '/products', h1: { en: 'Products', ar: 'المنتجات' },
    h2: { en: ['Fresh from our fields', cta.en], ar: ['طازجة من حقولنا', cta.ar] },
  },
  {
    path: '/products/tomatoes', h1: { en: 'Tomatoes', ar: 'طماطم' },
    h2: { en: ['Season, varieties and packaging', cta.en], ar: ['الموسم والأصناف والتعبئة', cta.ar] },
  },
  {
    path: '/sustainability', h1: { en: 'Sustainability', ar: 'الاستدامة' },
    h2: { en: ['Land managed for the long term', 'Four priorities', 'What it adds up to', cta.en], ar: ['أرض نديرها على المدى الطويل', 'أربع أولويات', 'ما يحققه ذلك', cta.ar] },
  },
  { path: '/news', h1: { en: 'News & Media', ar: 'الأخبار والإعلام' }, h2: { en: ['Latest from Jinet', cta.en], ar: ['أحدث أخبار جينيت', cta.ar] } },
  { path: '/news/jinet-unveils-new-brand', h1: { en: 'Jinet unveils its new brand identity', ar: 'جينيت تطلق هويتها المؤسسية الجديدة' }, h2: { en: ['More news', cta.en], ar: ['المزيد من الأخبار', cta.ar] } },
  {
    path: '/careers', h1: { en: 'Grow with us.', ar: 'انمُ معنا.' },
    h2: { en: ['Work you can see', 'Current jobs', 'No job that fits?'], ar: ['عمل تراه بعينك', 'الوظائف الحالية', 'لم تجد وظيفة مناسبة؟'] },
  },
  {
    path: '/careers/irrigation-engineer', h1: { en: 'Irrigation Engineer', ar: 'مهندس ري' },
    h2: { en: ['Responsibilities', 'Skills', 'Qualifications', 'Apply for this job'], ar: ['المسؤوليات', 'المهارات', 'المؤهلات', 'تقدّم لهذه الوظيفة'] },
  },
  { path: '/careers/apply', h1: { en: 'General application', ar: 'طلب توظيف عام' }, h2: { en: [], ar: [] } },
  { path: '/privacy', h1: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' }, h2: { en: [], ar: [] } },
  { path: '/terms', h1: { en: 'Terms of Use', ar: 'شروط الاستخدام' }, h2: { en: [], ar: [] } },
  { path: '/cookies', h1: { en: 'Cookie Policy', ar: 'سياسة ملفات تعريف الارتباط' }, h2: { en: [], ar: [] } },
  { path: '/contact', h1: { en: 'Get in Touch', ar: 'تواصل معنا' }, h2: { en: [], ar: [] } },
] as const

const problems = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  return violations.map((v) => [v.id, v.nodes.map((n) => n.target.join(' '))])
}

for (const locale of ['en', 'ar'] as const) {
  for (const { path, h1, h2 } of pages) {
    test.describe(`/${locale}${path}`, () => {
      test('has the headings of the design, in order', async ({ page }) => {
        await page.goto(`/${locale}${path}`)
        await expect(page.locator('h1')).toHaveText(h1[locale])
        await expect(page.locator('main h2')).toHaveText([...h2[locale]])
      })

      for (const colorScheme of ['light', 'dark'] as const) {
        test(`has no accessibility problems in ${colorScheme} mode`, async ({ page }) => {
          await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
          await page.goto(`/${locale}${path}`)
          expect(await problems(page)).toEqual([])
        })
      }

      test('fits phones, tablets and very large screens', async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 740 })
        await page.goto(`/${locale}${path}`)
        for (const width of [360, 768, 1024, 1920, 2560]) {
          await page.setViewportSize({ width, height: 900 })
          expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}`).toBeLessThanOrEqual(width)
        }
      })

      test('does not name the parent company', async ({ page }) => {
        await page.goto(`/${locale}${path}`)
        expect(await page.content()).not.toMatch(/hassan ?allam|حسن علام/i)
      })

      test('shows nothing unconfirmed in production', async ({ page }) => {
        expect((await page.goto(`${PRODUCTION}/${locale}${path}`))?.status()).toBe(200)
        expect(await page.locator('body').innerText()).not.toMatch(/To confirm|قيد التأكيد|12,000|150,000|40%|1,500|2026-|Netherlands|هولندا|Demo:/)
        // Only the legal pages carry a date that Jinet has published itself.
        if (!/privacy|terms|cookies/.test(path)) expect(await page.locator('main').innerText()).not.toMatch(/2026/)
      })
    })
  }

  test(`every link on the ${locale} pages opens a real page`, async ({ page, request }) => {
    const links = new Set<string>()
    for (const { path } of pages) {
      await page.goto(`/${locale}${path}`)
      for (const href of await page.locator('a[href^="/"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!))) links.add(href)
    }
    expect(links.size).toBeGreaterThanOrEqual(30)
    const answers = await Promise.all([...links].map(async (href) => [href, (await request.get(href)).status()] as const))
    expect(answers.filter(([, status]) => status !== 200)).toEqual([])
  })
}

test('no service, product or article shows anything unconfirmed in production', async ({ request }) => {
  const paths = [...services.map(({ slug }) => `services/${slug}`), ...products.map(({ slug }) => `products/${slug}`), ...articles.map(({ slug }) => `news/${slug}`)]
  await Promise.all(['en', 'ar'].flatMap((locale) => paths.map(async (path) => {
    const main = (await (await request.get(`${PRODUCTION}/${locale}/${path}`)).text()).match(/<main.*<\/main>/s)![0]
    expect(main, `${locale}/${path}`).not.toMatch(/To confirm|قيد التأكيد|20\+|أكثر من 20|12,000|150,000|40%|1,500|2026/)
  })))
})

test('lists the six services and the four kinds of produce', async ({ page }) => {
  const names = ['Land reclamation', 'Soil enhancement', 'Irrigation development', 'Modern farming and cultivation', 'Food processing', 'Local and international distribution']
  for (const path of ['', '/services', '/projects']) {
    await page.goto(`/en${path}`)
    await expect(page.locator('[data-services] h3')).toHaveText(names)
  }
  await page.goto('/en/services')
  await expect(page.locator('[data-produce] li')).toHaveText(['Berries', 'Oranges', 'Carrots', 'Green vegetables'])
})

test('Arabic is never slanted and English headlines always are', async ({ page }) => {
  for (const { path } of pages) {
    await page.goto(`/ar${path}`)
    const slanted = await page.locator('body *').evaluateAll((all) => all.filter((e) => /italic|oblique/.test(getComputedStyle(e).fontStyle)).map((e) => e.outerHTML.slice(0, 80)))
    expect(slanted, path).toEqual([])
    await page.goto(`/en${path}`)
    for (const style of await page.locator('h1, h2, h3').evaluateAll((all) => all.map((e) => getComputedStyle(e).fontStyle))) expect(style, path).toBe('italic')
  }
})

test('the panels line up with the page on very large screens', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a large screen')
  await page.setViewportSize({ width: 2560, height: 1200 })
  for (const locale of ['en', 'ar']) {
    await page.goto(`/${locale}`)
    const start = (selector: string) => page.locator(selector).first().evaluate((e) => { const { left, right } = e.getBoundingClientRect(); return document.dir === 'rtl' ? innerWidth - right : left })
    // Half a scroll bar of difference is fine.
    expect(Math.abs(await start('.pan h2') - await start('.sec h2')), locale).toBeLessThan(12)
  }
})

test('the photo above the footer leaves room for its text on a tablet', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a tablet')
  for (const width of [768, 820]) {
    await page.setViewportSize({ width, height: 1100 })
    await page.goto('/en')
    expect((await page.locator('.band img').boundingBox())!.height, `${width}`).toBeLessThan(500)
  }
})

test('an unknown page keeps the look of the site', async ({ page }) => {
  await page.goto('/en/no-such-page')
  await expect(page.locator('h1')).toHaveText('This field is empty.')
  expect((await problems(page)).filter(([id]) => id !== 'document-title')).toEqual([])
})

for (const [locale, title, again] of [['en', 'Something went wrong.', 'Try again'], ['ar', 'حدث خطأ ما.', 'حاول مرة أخرى']] as const) {
  test(`a crash in ${locale} keeps the look of the site and can be tried again`, async ({ page }) => {
    // Breaks the contact form while the page is drawn, until it is told to stop.
    await page.addInitScript(() => {
      const get = URLSearchParams.prototype.get
      URLSearchParams.prototype.get = function (name) {
        if (name === 'product' && !(window as unknown as { mended?: boolean }).mended) throw new Error('broken on purpose')
        return get.call(this, name)
      }
    })
    await page.goto(`/${locale}/contact`)
    await expect(page.locator('h1')).toHaveText(title)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByText('broken on purpose')).toHaveCount(0)
    expect(await problems(page)).toEqual([])
    await page.evaluate(() => { (window as unknown as { mended?: boolean }).mended = true })
    await page.getByRole('button', { name: again }).click()
    await expect(page.locator('form textarea')).toBeVisible()
  })
}
