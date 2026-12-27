import { expect, it } from 'vitest'
import { securityHeaders } from './securityHeaders'
import { jsonLd, pageMeta } from './seo'

it('links both languages of a page and shares it with a picture', () => {
  const meta = pageMeta({ locale: 'ar', path: '/about', title: 'من نحن', description: 'وصف' })
  expect(meta.alternates).toEqual({ canonical: '/ar/about', languages: { en: '/en/about', ar: '/ar/about', 'x-default': '/en/about' } })
  expect(meta.openGraph).toMatchObject({ title: 'من نحن', url: '/ar/about', locale: 'ar_EG', images: [expect.objectContaining({ url: '/share-ar.png' })] })
})

it('uses a small copy of a page photo for sharing', () => {
  const meta = pageMeta({ locale: 'en', path: '/x', title: 'X', description: 'X', image: 'citrus-basket' })
  expect(meta.openGraph).toMatchObject({ images: [{ url: '/_next/image?url=%2Fimages%2Fcitrus-basket.jpg&w=1200&q=75', width: 1200, height: 1800, alt: 'A basket of oranges and limes' }] })
})

it('cannot be broken out of by text from the backend', () => {
  expect(jsonLd({ '@type': 'JobPosting', title: '</script><script>alert(1)</script>' })).not.toContain('<')
})

const value = (headers: { key: string; value: string }[], key: string) => headers.find((h) => h.key === key)?.value

it('insists on a secure connection only where there is one', () => {
  const secure = securityHeaders({ siteUrl: 'https://example.com', dev: false })
  expect(value(secure, 'Strict-Transport-Security')).toMatch(/max-age=\d{8}/)
  expect(value(secure, 'Content-Security-Policy')).toContain('upgrade-insecure-requests')
  const local = securityHeaders({ siteUrl: 'http://localhost:3000', dev: false })
  expect(value(local, 'Strict-Transport-Security')).toBeUndefined()
  expect(value(local, 'Content-Security-Policy')).not.toContain('upgrade-insecure-requests')
})

it('allows eval only while developing', () => {
  expect(value(securityHeaders({ siteUrl: 'http://localhost:3000', dev: true }), 'Content-Security-Policy')).toContain("'unsafe-eval'")
  expect(value(securityHeaders({ siteUrl: 'http://localhost:3000', dev: false }), 'Content-Security-Policy')).not.toContain("'unsafe-eval'")
})
