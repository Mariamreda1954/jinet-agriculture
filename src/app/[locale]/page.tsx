import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { use } from 'react'
import { Brackets } from '@/brand/Brackets'
import { CtaBand } from '@/components/layout/CtaBand'
import { Panels } from '@/components/layout/Panels'
import { ServiceList } from '@/components/layout/ServiceList'
import { Photo } from '@/components/ui/Photo'
import { home } from '@/content/pages'
import type { Locale } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { JsonLd } from '@/components/JsonLd'
import { organisation } from '@/content/structuredData'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'site' })
  return { ...pageMeta({ locale, path: '', title: t('name'), description: t('description') }), title: { absolute: t('name') } }
}

export default function HomePage({ params }: Props) {
  const { locale } = use(params)
  setRequestLocale(locale)
  return (
    <>
      <JsonLd data={organisation(locale)} />
      <section className="hero">
        <div className="w">
          <Brackets>
            <div className="g2">
              <div>
                <h1>{home.title[locale]}</h1>
                <p>{home.text[locale]}</p>
                <div className="cta">
                  <Link className="btn" href="/services">{home.servicesLink[locale]}</Link>
                  <Link className="btn g" href="/about">{home.aboutLink[locale]}</Link>
                </div>
              </div>
              <Photo name="design-chard" sizes="(max-width: 860px) 85vw, 492px" eager />
            </div>
          </Brackets>
        </div>
      </section>
      <Panels first="committed" />
      <section className="sec">
        <div className="w two">
          <div><p className="k">{home.about.label[locale]}</p><h2>{home.about.title[locale]}</h2></div>
          <div>
            {home.about.text[locale].map((text) => <p key={text}>{text}</p>)}
            <Link className="btn s" href="/about">{home.about.link[locale]}<span className="sr-only"> {home.about.linkTopic[locale]}</span></Link>
          </div>
        </div>
        <div className="w"><ServiceList /></div>
      </section>
      <CtaBand />
    </>
  )
}
