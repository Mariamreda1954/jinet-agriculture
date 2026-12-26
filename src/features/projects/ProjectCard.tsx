import { useLocale } from 'next-intl'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { governorates, statuses, type Project } from '@/content/projects'
import { Link } from '@/i18n/navigation'

export function ProjectCard({ project, sizes, className = '' }: { project: Project; sizes: string; className?: string }) {
  const locale = useLocale()
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative min-h-60 grow overflow-hidden">
        <Photo name={project.images[0]!} sizes={sizes} decorative className="transition-transform duration-500 group-hover:scale-103" />
        <p className="absolute start-0 top-0 bg-lime px-3 py-1.5 text-sm font-semibold text-green">{statuses[project.status][locale]}</p>
      </div>
      <div className="pt-4">
        <h3 className="text-heading">
          {/* The link covers the whole card, but is read out as the title only. */}
          <Link href={`/projects/${project.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{project.title[locale]}</Link>
        </h3>
        <p className="mt-1 text-brown">
          {governorates[project.governorate][locale]}
          <FactValue fact={project.area}>{(area) => <>{locale === 'ar' ? '، ' : ', '}{area[locale]}</>}</FactValue>
        </p>
      </div>
    </article>
  )
}
