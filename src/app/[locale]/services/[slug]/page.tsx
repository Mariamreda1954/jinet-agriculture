import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { services, type Service } from '@/content/services'
import type { Locale } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export const generateStaticParams = () => services.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const service = services.find((item) => item.slug === slug)
  return service ? pageMeta({ locale, path: `/services/${slug}`, title: service.title[locale], description: service.summary[locale], image: service.image }) : {}
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const service = services.find((item) => item.slug === slug)
  if (!service) notFound()
  return (
    <>
      <PageHeader title={service.title[locale]} lead={service.summary[locale]} />
      <Details service={service} locale={locale} />
      <CtaBand />
    </>
  )
}

function Details({ service, locale }: { service: Service; locale: Locale }) {
  const t = useTranslations('services')
  const { overview, why, technologies, steps, benefits, faq, claims = [], image, gallery } = service
  const { siteEnv } = readEnv(process.env)
  return (
    <>
      <section className="sec">
        <div className="w two">
          <div>
            <Photo name={image} className="shot" eager sizes="(max-width: 820px) 90vw, 502px" />
            <p className="after"><Link href="/services" className="link">{t('back')}</Link></p>
          </div>
          <div className="job">
            <h2>{t('overview')}</h2>
            {[...overview[locale], ...(why?.[locale] ?? [])].map((text) => <p key={text}>{text}</p>)}
            <h2>{t('technologies')}</h2>
            <ul>{technologies[locale].map((name) => <li key={name}>{name}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className="sec panel">
        <div className="w">
          <h2>{t('steps')}</h2>
          <ol className="svc">
            {steps.map(({ title, text }, i) => <li key={title.en}><b>0{i + 1}</b><h3>{title[locale]}</h3><p>{text[locale]}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="sec">
        <div className="w">
          <h2>{t('benefits')}</h2>
          <div className="vals">{benefits.map(({ title, text }) => <div key={title.en}><h3>{title[locale]}</h3><p>{text[locale]}</p></div>)}</div>
          <div className="gal even">
            {gallery.filter((name) => name !== image).slice(0, 3).map((name, i) => <Photo key={name} name={name} className={i === 0 ? 'tall' : undefined} sizes="(max-width: 760px) 50vw, 470px" />)}
          </div>
        </div>
      </section>
      <section className="sec panel">
        <div className="w">
          <h2>{t('faq')}</h2>
          <div className="faq">
            {faq.map(({ question, answer }) => <details key={question.en}><summary>{question[locale]}</summary><p>{answer[locale]}</p></details>)}
            {claims.filter((claim) => visibleFact(claim, siteEnv)).map((claim) => (
              <details key={claim.value.question.en}>
                <summary>{claim.value.question[locale]}</summary>
                <div><FactValue fact={claim}>{({ answer }) => answer[locale]}</FactValue></div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
