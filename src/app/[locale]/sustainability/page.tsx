import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { company } from '@/content/company'
import { sustainabilityPage as page } from '@/content/pages'
import type { Locale } from '@/content/types'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }
const { intro, commitment, approach, pillars, figures } = company.sustainability

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/sustainability', title: page.title[locale], description: intro[locale] })
}

export default async function SustainabilityPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const { siteEnv } = readEnv(process.env)
  const shown = figures.filter((figure) => visibleFact(figure, siteEnv))
  return (
    <>
      <PageHeader title={page.title[locale]} lead={intro[locale]} />
      <section className="sec">
        <div className="w two">
          <div><p className="k">{page.approach.label[locale]}</p><h2>{page.approach.title[locale]}</h2></div>
          <div><p>{commitment[locale]}</p><p>{approach[locale]}</p></div>
        </div>
        <div className="w">
          <div className="gal">
            <Photo name="farm-mint-field-wide" className="tall" eager sizes="(max-width: 760px) 80vw, 530px" />
            <Photo name="farm-drip-line-real" sizes="(max-width: 760px) 50vw, 336px" />
            <Photo name="farm-pivot-sunrise-wide" sizes="(max-width: 760px) 90vw, 800px" />
          </div>
        </div>
      </section>
      <section className="sec panel">
        <div className="w">
          <p className="k">{page.pillars.label[locale]}</p>
          <h2>{page.pillars.title[locale]}</h2>
          <ol className="svc">
            {pillars.map(({ title, text }, i) => <li key={title.en}><b>0{i + 1}</b><h3>{title[locale]}</h3><p>{text[locale]}</p></li>)}
          </ol>
        </div>
      </section>
      {shown.length > 0 && (
        <section className="sec">
          <div className="w">
            <p className="k">{page.figures.label[locale]}</p>
            <h2>{page.figures.title[locale]}</h2>
            <div className="vals">
              {shown.map((figure) => (
                <div key={figure.value.label.en}>
                  <FactValue fact={figure}>{({ value, label }) => <><p className="num"><bdi>{value[locale]}</bdi></p><p>{label[locale]}</p></>}</FactValue>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  )
}
