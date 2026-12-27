import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { LegalText } from '@/components/layout/LegalText'
import { legal } from '@/content/legal'
import type { Locale } from '@/content/types'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/terms', title: legal.terms.title[locale], description: legal.terms.body[locale][0]! })
}

export default async function TermsPage({ params }: Props) {
  setRequestLocale((await params).locale)
  return <LegalText name="terms" />
}
