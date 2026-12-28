import type { Metadata } from 'next'
import { images, type ImageName } from '@/content/images'
import type { Locale } from '@/content/types'
import { routing } from '@/i18n/routing'
import type { SitePhoto } from '@/lib/api'
import ar from '../../messages/ar.json'
import en from '../../messages/en.json'

export const siteName = (locale: Locale) => (locale === 'ar' ? ar : en).site.name

/** The same page in each language. x-default is what search engines offer everyone else. */
export const languageLinks = (path: string, base = '') => ({
  ...Object.fromEntries(routing.locales.map((locale) => [locale, `${base}/${locale}${path}`])),
  'x-default': `${base}/${routing.defaultLocale}${path}`,
})

function shareImage(locale: Locale, photo?: ImageName | SitePhoto) {
  if (!photo) return { url: `/share-${locale}.png`, width: 1200, height: 630, alt: siteName(locale) }
  const { src, width, height, alt } = typeof photo === 'string' ? images[photo] : photo
  // The originals are too heavy for messaging apps, so this asks Next.js for a smaller copy.
  return { url: `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`, width: 1200, height: Math.round((height / width) * 1200), alt: alt[locale] }
}

type PageMeta = { locale: Locale; /** Without the language, for example /about. */ path: string; title: string; description: string; image?: ImageName | SitePhoto; type?: 'website' | 'article' }

/** Everything search engines and link previews need to know about a page. */
export function pageMeta({ locale, path, title, description, image, type = 'website' }: PageMeta): Metadata {
  const url = `/${locale}${path}`
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageLinks(path) },
    openGraph: { type, url, title, description, siteName: siteName(locale), locale: locale === 'ar' ? 'ar_EG' : 'en_US', images: [shareImage(locale, image)] },
    twitter: { card: 'summary_large_image' },
  }
}

/** Safe to place inside a script tag. */
export const jsonLd = (data: Record<string, unknown>) => JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
