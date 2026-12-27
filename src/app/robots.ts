import type { MetadataRoute } from 'next'
import { readEnv } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
  const { siteEnv, siteUrl } = readEnv(process.env)
  if (siteEnv !== 'production') return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }, sitemap: `${siteUrl}/sitemap.xml` }
}
