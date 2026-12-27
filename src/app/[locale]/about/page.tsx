import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { Panels } from '@/components/layout/Panels'
import { Photo } from '@/components/ui/Photo'
import { about } from '@/content/pages'
import type { Locale } from '@/content/types'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/about', title: about.title[locale], description: about.lead[locale] })
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <>
      <PageHeader title={about.title[locale]} lead={about.lead[locale]} />
      <section className="sec">
        <div className="w two">
          <div><p className="k">{about.who.label[locale]}</p><h2>{about.who.title[locale]}</h2></div>
          <div>{about.who.text[locale].map((text) => <p key={text}>{text}</p>)}</div>
        </div>
        <div className="w">
          <div className="gal">
            <Photo name="design-worker" className="tall" eager sizes="(max-width: 760px) 50vw, 470px" />
            <Photo name="design-aerial" sizes="(max-width: 760px) 50vw, 440px" />
            <Photo name="design-chard" sizes="(max-width: 760px) 50vw, 336px" />
          </div>
        </div>
      </section>
      <Panels first="operation" />
      <section className="sec">
        <div className="w">
          <p className="k">{about.values.label[locale]}</p>
          <h2>{about.values.title[locale]}</h2>
          <div className="vals">
            {about.values.items.map(({ title, text }) => <div key={title.en}><h3>{title[locale]}</h3><p>{text[locale]}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
