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

type Props = { params: Promise<{ locale: Locale; id: string }> }

/** null: no such job. undefined: the backend did not answer, so the browser tries again. */
const getCareer = cache(async (id: string) => {
  await connection()
  return getServerCareers().get(id).catch(() => undefined)
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params
  const career = await getCareer(id)
  if (career) return { title: careerText(career, locale).title }
  const t = await getTranslations({ locale, namespace: 'nav' })
  return { title: t('careers') }
}

export default async function CareerPage({ params }: Props) {
  const { locale, id } = await params
  setRequestLocale(locale)
  const career = await getCareer(id)
  // In the demo, jobs added in the admin exist only in the browser, so the server cannot rule them out.
  if (career === null && !isSample) notFound()
  return <CareerDetail id={id} initial={career ?? null} />
}
