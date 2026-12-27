import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { careersPage } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ApplicationForm } from '@/features/careers/ApplicationForm'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }
const { label, text } = careersPage.general

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/careers/apply', title: label[locale], description: text[locale] })
}

export default async function ApplyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <>
      <PageHeader title={label[locale]} lead={text[locale]} />
      <section className="sec"><div className="w"><div className="text"><ApplicationForm careerId={null} /></div></div></section>
    </>
  )
}
