import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { routing } from '@/i18n/routing'
import { kinds } from '@/lib/api/content'
import { getServerCareers, getServerContent } from '@/lib/api/server'
import { readEnv } from '@/lib/env'
import { languageLinks } from '@/lib/seo'

const pages = ['', '/about', '/about/vision', '/services', '/projects', '/products', '/sustainability', '/news', '/careers', '/careers/apply', '/contact', '/privacy', '/terms', '/cookies']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection() // Its contents change without a new build.
  const { siteUrl } = readEnv(process.env)
  // If the backend does not answer, the rest of the site is still listed.
  const [careers, ...content] = await Promise.all([
    getServerCareers().list().catch(() => []),
    ...kinds.map(async (kind) => (await getServerContent().list(kind) ?? []).map(({ slug }) => `/${kind}/${encodeURIComponent(slug)}`)),
  ])
  const paths = [
    ...pages,
    ...content.flat(),
    ...careers.filter(({ status }) => status === 'open').map(({ id }) => `/careers/${encodeURIComponent(id)}`),
  ]
  return paths.flatMap((path) => routing.locales.map((locale) => ({ url: `${siteUrl}/${locale}${path}`, alternates: { languages: languageLinks(path, siteUrl) } })))
}
