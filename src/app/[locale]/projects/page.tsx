import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { Photo } from '@/components/ui/Photo'
import { projects } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ProjectList } from '@/features/projects/ProjectList'
import { ServiceStrip } from '@/features/services/ServiceList'
import { toLinks } from '@/features/services/toLinks'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/projects', title: projects.title[locale], description: projects.lead[locale] })
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const content = getServerContent()
  const [list, services] = await Promise.all([content.list('projects'), content.list('services')])
  return (
    <>
      <PageHeader title={projects.title[locale]} lead={projects.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{projects.approach.label[locale]}</p>
          <h2>{projects.approach.title[locale]}</h2>
          <ServiceStrip initial={services && toLinks(services)} />
          <div className="gal">
            <Photo name="design-wheat" className="tall" eager sizes="(max-width: 760px) 80vw, 530px" />
            <Photo name="design-aerial" sizes="(max-width: 760px) 50vw, 440px" />
            <Photo name="design-worker" sizes="(max-width: 760px) 50vw, 336px" />
          </div>
        </div>
      </section>
      <section className="sec panel">
        <ProjectList initial={list} />
      </section>
      <CtaBand />
    </>
  )
}
