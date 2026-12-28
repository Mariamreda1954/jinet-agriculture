import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import type { Locale } from '@/content/types'
import { ServiceView } from '@/features/services/ServiceView'
import { isSample } from '@/lib/api'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const service = await getServerContent().get('services', slug)
  return service ? pageMeta({ locale, path: `/services/${slug}`, title: service.title[locale], description: service.summary[locale], image: service.photo }) : {}
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const service = await getServerContent().get('services', slug)
  // In the demo the browser may hold a service that the server does not know.
  if (service === null && !isSample) notFound()
  return (
    <>
      <ServiceView key={slug} slug={slug} initial={service ?? null} />
      <CtaBand />
    </>
  )
}
