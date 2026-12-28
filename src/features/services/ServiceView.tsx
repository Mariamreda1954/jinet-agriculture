'use client'
import { useLocale, useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'
import { PublishedItem } from '@/components/layout/Published'
import { Gallery } from '@/components/ui/Gallery'
import { Picture } from '@/components/ui/Picture'
import { ShownFact } from '@/components/ui/ShownFact'
import { Link } from '@/i18n/navigation'
import { isSample, type Items } from '@/lib/api'

export const ServiceView = ({ slug, initial }: { slug: string; initial: Items['services'] | null }) => (
  <PublishedItem kind="services" slug={slug} initial={initial}>{(service) => <Details service={service} />}</PublishedItem>
)

function Details({ service }: { service: Items['services'] }) {
  const t = useTranslations('services')
  const locale = useLocale()
  const { title: name, summary, overview, why, technologies, steps, benefits, photo, photos } = service
  const questions = service.questions.filter(({ verified }) => verified || isSample)
  return (
    <>
      <PageHeader title={name[locale]} lead={summary[locale]} />
      <section className="sec">
        <div className="w two">
          <div>
            <Picture photo={photo} className="shot" eager sizes="(max-width: 820px) 90vw, 502px" />
            <p className="after"><Link href="/services" className="link">{t('back')}</Link></p>
          </div>
          <div className="job">
            <h2>{t('overview')}</h2>
            {[...overview[locale], ...(why?.[locale] ?? [])].map((text, i) => <p key={i}>{text}</p>)}
            {technologies && <><h2>{t('technologies')}</h2><ul>{technologies[locale].map((text, i) => <li key={i}>{text}</li>)}</ul></>}
          </div>
        </div>
      </section>
      {steps.length > 0 && (
        <section className="sec panel">
          <div className="w">
            <h2>{t('steps')}</h2>
            <ol className="svc">
              {steps.map(({ title, text }, i) => <li key={i}><b>{String(i + 1).padStart(2, '0')}</b><h3>{title[locale]}</h3><p>{text[locale]}</p></li>)}
            </ol>
          </div>
        </section>
      )}
      {(benefits.length > 0 || photos.length > 0) && (
        <section className="sec">
          <div className="w">
            {benefits.length > 0 && <><h2>{t('benefits')}</h2><div className="vals">{benefits.map(({ title, text }, i) => <div key={i}><h3>{title[locale]}</h3><p>{text[locale]}</p></div>)}</div></>}
            <Gallery photos={photos} />
          </div>
        </section>
      )}
      {questions.length > 0 && (
        <section className="sec panel">
          <div className="w">
            <h2>{t('faq')}</h2>
            <div className="faq">
              {questions.map(({ question, answer, verified }, i) => (
                <details key={i}>
                  <summary>{question[locale]}</summary>
                  <p><ShownFact fact={{ value: answer, verified }}>{(text) => text[locale]}</ShownFact></p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
