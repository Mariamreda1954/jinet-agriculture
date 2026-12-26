import { useTranslations } from 'next-intl'
import { SectionHead } from '@/components/layout/SectionHead'
import { TextLink } from '@/components/ui/TextLink'
import { projects } from '@/content/projects'
import { ProjectCard } from '@/features/projects/ProjectCard'

export function Projects() {
  const t = useTranslations('home')
  const [first, ...rest] = projects.slice(0, 3)
  return (
    <section data-section="projects" className="wrap py-16 text-green md:py-28">
      <SectionHead title={t('projectsTitle')} text={t('projectsText')} link={<TextLink href="/projects">{t('projectsLink')}</TextLink>} />
      <div className="grid gap-x-6 gap-y-10 lg:grid-cols-[1.7fr_1fr] lg:grid-rows-2">
        <ProjectCard project={first!} sizes="(min-width: 64rem) 60vw, 90vw" className="min-h-96 lg:row-span-2" />
        {rest.map((project) => <ProjectCard key={project.slug} project={project} sizes="(min-width: 64rem) 34vw, 90vw" />)}
      </div>
    </section>
  )
}
