'use client'
import { useLocale, useTranslations } from 'next-intl'
import { Fragment } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { PublishedItem } from '@/components/layout/Published'
import { Gallery } from '@/components/ui/Gallery'
import { Picture } from '@/components/ui/Picture'
import { isShown, ShownFact } from '@/components/ui/ShownFact'
import { governorates, statuses } from '@/content/projects'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'
import { formatNumber } from '@/lib/format'

export const ProjectView = ({ slug, initial }: { slug: string; initial: Items['projects'] | null }) => (
  <PublishedItem kind="projects" slug={slug} initial={initial}>{(project) => <Details project={project} />}</PublishedItem>
)

function Details({ project }: { project: Items['projects'] }) {
  const t = useTranslations('projects')
  const locale = useLocale()
  const { title, governorate, progress, services, crops, irrigation, area, year, jobsCreated, photo, photos, beforeAfter } = project
  const place = governorates[governorate][locale]
  const stage = statuses[progress][locale]
  return (
    <>
      <PageHeader title={title[locale]} lead={`${place} · ${stage}`} />
      <section className="sec">
        <div className="w two">
          <div>
            <Picture photo={photo} className="shot" eager sizes="(max-width: 820px) 90vw, 502px" />
            <p className="after"><Link href="/projects" className="link">{t('back')}</Link></p>
          </div>
          <div>
            <h2 className="sub">{t('facts')}</h2>
            <dl className="facts">
              <dt>{t('place')}</dt><dd>{place}</dd>
              <dt>{t('progress')}</dt><dd>{stage}</dd>
              {services.length > 0 && (
                <>
                  <dt>{t('services')}</dt>
                  <dd>{services.map((service, i) => <Fragment key={service.slug}>{i > 0 && ' · '}<Link href={`/services/${service.slug}`} className="link">{service.title[locale]}</Link></Fragment>)}</dd>
                </>
              )}
              {crops && <><dt>{t('crops')}</dt><dd>{crops[locale]}</dd></>}
              {irrigation && <><dt>{t('irrigation')}</dt><dd>{irrigation[locale]}</dd></>}
              {isShown(area) && <><dt>{t('area')}</dt><dd><ShownFact fact={area}>{(value) => value[locale]}</ShownFact></dd></>}
              {isShown(year) && <><dt>{t('year')}</dt><dd><ShownFact fact={year}>{(value) => value}</ShownFact></dd></>}
              {isShown(jobsCreated) && <><dt>{t('jobsCreated')}</dt><dd><ShownFact fact={jobsCreated}>{(value) => formatNumber(value, locale)}</ShownFact></dd></>}
            </dl>
          </div>
        </div>
      </section>
      <section className="sec panel">
        <div className="w">
          <h2>{t('story')}</h2>
          <div className="vals">{(['challenge', 'solution', 'result'] as const).map((part) => <div key={part}><h3>{t(part)}</h3><p>{project[part][locale]}</p></div>)}</div>
          <Gallery photos={photos} />
        </div>
      </section>
      {beforeAfter && (
        <section className="sec">
          <div className="w">
            <h2>{t('beforeAfter')}</h2>
            <div className="gal even">
              {(['before', 'after'] as const).map((moment) => (
                <figure key={moment}><Picture photo={beforeAfter[moment]} sizes="(max-width: 760px) 50vw, 560px" /><figcaption>{t(moment)}</figcaption></figure>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
