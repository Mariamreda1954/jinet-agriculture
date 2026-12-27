import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { LegalText } from '@/components/layout/LegalText'
import { legal } from '@/content/legal'
import type { Locale } from '@/content/types'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: legal.cookies.title[(await params).locale] }
}

export default async function CookiesPage({ params }: Props) {
  setRequestLocale((await params).locale)
  return <LegalText name="cookies" />
}
