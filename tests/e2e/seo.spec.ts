import { expect, test, type APIRequestContext } from '@playwright/test'
import { articles } from '../../src/content/news'
import { products } from '../../src/content/products'
import { services } from '../../src/content/services'
import { PRODUCTION } from '../../playwright.config'

const paths = [
  '', '/about', '/about/vision', '/services', '/projects', '/products', '/sustainability', '/news', '/careers', '/careers/apply', '/contact', '/privacy', '/terms', '/cookies',
  ...services.map(({ slug }) => `/services/${slug}`), ...products.map(({ slug }) => `/products/${slug}`), ...articles.map(({ slug }) => `/news/${slug}`),
]
const job = '/careers/irrigation-engineer'

const head = async (request: APIRequestContext, url: string) => {
  const response = await request.get(url)
  expect(response.status(), url).toBe(200)
  const html = await response.text()
  const text = (pattern: RegExp) => html.match(pattern)?.[1] ?? ''
  const meta = (name: string) => text(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))
  const languages = Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], m[2]]))
  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]!))
  return { title: text(/<title>([^<]*)<\/title>/), canonical: text(/<link rel="canonical" href="([^"]*)"/), meta, languages, data, headers: response.headers() }
}

for (const locale of ['en', 'ar'] as const) {
  test(`every ${locale} page describes itself to search engines`, async ({ request }) => {
    const pages = await Promise.all([...paths, job].map(async (path) => ({ path, ...await head(request, `/${locale}${path}`) })))
    for (const { path, title, canonical, meta, languages, headers } of pages) {
      const at = (l: string) => expect.stringMatching(new RegExp(`^http://localhost:\\d+/${l}${path}$`))
      expect(title, path).not.toBe('')
      expect(meta('description').length, path).toBeGreaterThan(20)
      expect(canonical, path).toEqual(at(locale))
      expect(languages, path).toEqual({ en: at('en'), ar: at('ar'), 'x-default': at('en') })
      expect(headers.link ?? '', path).not.toContain('hreflang')
      expect(meta('og:title'), path).not.toBe('')
      expect(meta('og:url'), path).toBe(canonical)
      expect(meta('og:locale'), path).toBe(locale === 'ar' ? 'ar_EG' : 'en_US')
      expect(meta('og:image'), path).toMatch(/^http/)
    }
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.meta('description'))).size).toBe(pages.length)
  })
}

test('the pictures for shared links exist', async ({ request }) => {
  for (const path of ['/en', '/ar', '/en/news/jinet-unveils-new-brand', '/en/products/tomatoes']) {
    const url = (await head(request, path)).meta('og:image').replaceAll('&amp;', '&')
    const image = await request.get(url)
    expect(image.status(), url).toBe(200)
    expect(image.headers()['content-type'], url).toMatch(/^image\/(png|jpeg)/)
    expect((await image.body()).length, url).toBeLessThan(600_000)
  }
})

test('search engines are kept out of the preview', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toMatch(/^User-Agent: \*\s+Disallow: \/\s*$/i)
  expect((await head(request, '/en')).meta('robots')).toContain('noindex')
})

test('search engines may read the public site but not the admin', async ({ request }) => {
  const robots = await (await request.get(`${PRODUCTION}/robots.txt`)).text()
  expect(robots).toMatch(/Allow: \/\n/)
  expect(robots).toMatch(/Disallow: \/admin\n/)
  expect(robots).toMatch(/Disallow: \/api\n/)
  expect(robots).toContain(`Sitemap: ${PRODUCTION}/sitemap.xml`)
  expect((await head(request, `${PRODUCTION}/en`)).meta('robots')).not.toContain('noindex')
})

test('the sitemap has every public page in both languages', async ({ request }) => {
  const read = async (base: string) => [...(await (await request.get(`${base}/sitemap.xml`)).text()).matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]!)
  const expected = ['en', 'ar'].flatMap((l) => paths.map((path) => `/${l}${path}`))
  // The production copy has no backend here: the sitemap must still work, without the jobs.
  expect((await read(PRODUCTION)).sort()).toEqual([...expected].sort())
  const preview = await read('')
  expect(preview).toEqual(expect.arrayContaining([...expected, `/en${job}`, `/ar${job}`]))
  expect(preview.filter((path) => /admin|styleguide|api/.test(path))).toEqual([])
})

test('structured data describes the company, articles and jobs', async ({ request }) => {
  expect((await head(request, '/ar')).data).toEqual([expect.objectContaining({ '@type': 'Organization', name: 'جينيت – مؤسسة زراعية' })])
  expect((await head(request, '/en/news/jinet-unveils-new-brand')).data).toEqual([expect.objectContaining({ '@type': 'NewsArticle', headline: 'Jinet unveils its new brand identity' })])
  expect((await head(request, `/en${job}`)).data).toEqual([expect.objectContaining({ '@type': 'JobPosting', title: 'Irrigation Engineer', employmentType: 'FULL_TIME' })])
  // The article dates are not confirmed yet, so production must not publish them here either.
  expect((await head(request, `${PRODUCTION}/en/news/jinet-unveils-new-brand`)).data[0]).not.toHaveProperty('datePublished')
})

test('every answer carries the security headers', async ({ request }) => {
  for (const path of ['/en', '/ar/contact', '/admin/login', '/robots.txt', '/api/careers', '/en/no-such-page']) {
    const headers = (await request.get(path)).headers()
    for (const rule of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"]) expect(headers['content-security-policy'], path).toContain(rule)
    expect(headers['content-security-policy'], path).not.toContain('unsafe-eval')
    expect(headers['x-content-type-options'], path).toBe('nosniff')
    expect(headers['x-frame-options'], path).toBe('DENY')
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin')
    expect(headers['permissions-policy'], path).toContain('camera=()')
  }
})

test('the security policy blocks nothing the pages need', async ({ page }) => {
  const blocked: string[] = []
  await page.exposeFunction('report', (text: string) => { blocked.push(text) })
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => (window as unknown as { report(text: string): void }).report(`${location.pathname}: ${e.violatedDirective} ${e.blockedURI}`)))
  for (const path of ['/en', '/ar/careers', '/en/contact', '/en/products/tomatoes', '/admin/login']) await page.goto(path, { waitUntil: 'load' })
  expect(blocked).toEqual([])
})

const moved: [string, string][] = [
  ['/about-us', '/en/about'], ['/about-us/', '/en/about'], ['/ar/about-us', '/ar/about'],
  ['/privacy-policy', '/en/privacy'], ['/ar/terms-of-use', '/ar/terms'], ['/cookie-policy', '/en/cookies'],
  ['/jobs/irrigation-engineer', '/en/careers'], ['/ar/jobs/irrigation-engineer', '/ar/careers'],
  ['/first-harvest-west-minya', '/en/news/first-harvest-west-minya'], ['/ar/jinet-organics-launch', '/ar/news/jinet-organics-launch'],
  ['/projects/west-minya-reclamation', '/en/projects'], ['/ar/projects/toshka-pack-house', '/ar/projects'],
  ['/services/food-processing', '/en/services/food-processing'], ['/products/tomatoes', '/en/products/tomatoes'],
]
test('the main photo of a page is loaded first', async ({ request }) => {
  for (const path of ['/en', '/en/services/land-reclamation', '/en/products/tomatoes']) expect(await (await request.get(path)).text(), path).toMatch(/<link rel="preload" as="image"[^>]*fetchPriority="high"/i)
})

test('links say where they lead', async ({ page }) => {
  await page.goto('/en')
  await expect(page.getByRole('link', { name: 'Read more about Jinet' })).toBeVisible()
  await page.goto('/ar')
  await expect(page.getByRole('link', { name: 'اقرأ المزيد عن جينيت' })).toBeVisible()
})

test('addresses of the old site lead to the new pages', async ({ request }) => {
  for (const [from, to] of moved) {
    const response = await request.get(from)
    expect([response.status(), new URL(response.url()).pathname], from).toEqual([200, to])
  }
})
