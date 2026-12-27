import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { articles } from '@/content/news'
import { products } from '@/content/products'
import { services } from '@/content/services'
import { routing } from '@/i18n/routing'
import { getServerCareers } from '@/lib/api/server'
import { readEnv } from '@/lib/env'
import { languageLinks } from '@/lib/seo'

const pages = ['', '/about', '/about/vision', '/services', '/projects', '/products', '/sustainability', '/news', '/careers', '/careers/apply', '/contact', '/privacy', '/terms', '/cookies']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection() // Jobs change without a new build.
  const { siteUrl } = readEnv(process.env)
  // If the backend does not answer, the rest of the site is still listed.
  const careers = await getServerCareers().list().catch(() => [])
  const paths = [
    ...pages,
    ...services.map(({ slug }) => `/services/${slug}`),
    ...products.map(({ slug }) => `/products/${slug}`),
    ...articles.map(({ slug }) => `/news/${slug}`),
    ...careers.filter(({ status }) => status === 'open').map(({ id }) => `/careers/${encodeURIComponent(id)}`),
  ]
  return paths.flatMap((path) => routing.locales.map((locale) => ({ url: `${siteUrl}/${locale}${path}`, alternates: { languages: languageLinks(path, siteUrl) } })))
}
