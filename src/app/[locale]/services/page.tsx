import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { ProduceShape } from '@/brand/Produce'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { services } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ServiceList } from '@/features/services/ServiceList'
import { toLinks } from '@/features/services/toLinks'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/services', title: services.title[locale], description: services.lead[locale] })
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const list = await getServerContent().list('services')
  return (
    <>
      <PageHeader title={services.title[locale]} lead={services.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{services.list.label[locale]}</p>
          <ServiceList initial={list && toLinks(list)} titled />
        </div>
      </section>
      <section className="sec produce">
        <div className="w">
          <p className="k">{services.produce.label[locale]}</p>
          <h2>{services.produce.title[locale]}</h2>
          <ul className="tiles" data-produce>
            {services.produce.items.map(({ kind, name }) => <li key={kind}><ProduceShape kind={kind} />{name[locale]}</li>)}
          </ul>
          <p className="note">{services.produce.note[locale]}</p>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
