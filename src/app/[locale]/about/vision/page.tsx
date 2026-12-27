import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { company } from '@/content/company'
import { visionPage as page } from '@/content/pages'
import type { Locale } from '@/content/types'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/about/vision', title: page.title[locale], description: company.vision[locale] })
}

export default async function VisionPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <>
      <PageHeader title={page.title[locale]} lead={page.lead[locale]} />
      <section className="sec"><div className="w two"><h2>{page.vision[locale]}</h2><p className="big">{company.vision[locale]}</p></div></section>
      <section className="sec panel"><div className="w two"><h2>{page.mission[locale]}</h2><p className="big">{company.mission[locale]}</p></div></section>
      <section className="sec">
        <div className="w">
          <h2>{page.values[locale]}</h2>
          <ol className="svc">
            {company.values.map(({ title, text }, i) => <li key={title.en}><b>0{i + 1}</b><h3>{title[locale]}</h3><p>{text[locale]}</p></li>)}
          </ol>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
