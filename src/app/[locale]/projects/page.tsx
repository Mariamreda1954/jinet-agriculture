import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { Photo } from '@/components/ui/Photo'
import { chain, projects } from '@/content/pages'
import type { Locale } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/projects', title: projects.title[locale], description: projects.lead[locale] })
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <>
      <PageHeader title={projects.title[locale]} lead={projects.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{projects.approach.label[locale]}</p>
          <h2>{projects.approach.title[locale]}</h2>
          <ol className="chain" data-services>
            {chain.map(({ slug, title }, i) => <li key={slug}><b>0{i + 1}</b><h3>{title[locale]}</h3></li>)}
          </ol>
          <div className="gal">
            <Photo name="design-wheat" className="tall" eager sizes="(max-width: 760px) 80vw, 530px" />
            <Photo name="design-aerial" sizes="(max-width: 760px) 50vw, 440px" />
            <Photo name="design-worker" sizes="(max-width: 760px) 50vw, 336px" />
          </div>
        </div>
      </section>
      <section className="sec panel">
        <div className="w two">
          <div><p className="k">{projects.profiles.label[locale]}</p><h2>{projects.profiles.title[locale]}</h2></div>
          <div>
            <p>{projects.profiles.text[locale]}</p>
            <Link className="btn s" href="/contact">{projects.profiles.link[locale]}</Link>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
