import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { cache } from 'react'
import type { Locale } from '@/content/types'
import { CareerDetail } from '@/features/careers/CareerDetail'
import { careerText } from '@/features/careers/careerText'
import { isSample } from '@/lib/api'
import { getServerCareers } from '@/lib/api/server'
import { JsonLd } from '@/components/JsonLd'
import { company } from '@/content/company'
import { jobPosting } from '@/content/structuredData'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; id: string }> }

/** null: no such job. undefined: the backend did not answer, so the browser tries again. */
const getCareer = cache(async (id: string) => {
  await connection()
  return getServerCareers().get(id).catch(() => undefined)
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params
  const career = await getCareer(id)
  const path = `/careers/${id}`
  if (career) {
    const { title, section, location, responsibilities } = careerText(career, locale)
    return pageMeta({ locale, path, title, description: [title, section, location, ...responsibilities].join(locale === 'ar' ? '، ' : ', ') })
  }
  const t = await getTranslations({ locale, namespace: 'nav' })
  return { ...pageMeta({ locale, path, title: t('careers'), description: company.careers.intro[locale] }), ...(career === null && { robots: { index: false } }) }
}

export default async function CareerPage({ params }: Props) {
  const { locale, id } = await params
  setRequestLocale(locale)
  const career = await getCareer(id)
  // In the demo, jobs added in the admin exist only in the browser, so the server cannot rule them out.
  if (career === null && !isSample) notFound()
  return (
    <>
      {career?.status === 'open' && <JsonLd data={jobPosting(career, locale)} />}
      <CareerDetail id={id} initial={career ?? null} />
    </>
  )
}
