import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import type { Locale } from '@/content/types'
import { ProjectView } from '@/features/projects/ProjectView'
import { isSample } from '@/lib/api'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const project = await getServerContent().get('projects', slug)
  return project ? pageMeta({ locale, path: `/projects/${slug}`, title: project.title[locale], description: project.solution[locale].slice(0, 300), image: project.photo }) : {}
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const project = await getServerContent().get('projects', slug)
  // In the demo the browser may hold a project that the server does not know.
  if (project === null && !isSample) notFound()
  return (
    <>
      <ProjectView key={slug} slug={slug} initial={project ?? null} />
      <CtaBand />
    </>
  )
}
