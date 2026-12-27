import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { LegalText } from '@/components/layout/LegalText'
import { legal } from '@/content/legal'
import type { Locale } from '@/content/types'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/privacy', title: legal.privacy.title[locale], description: legal.privacy.body[locale][0]! })
}

export default async function PrivacyPage({ params }: Props) {
  setRequestLocale((await params).locale)
  return <LegalText name="privacy" />
}
