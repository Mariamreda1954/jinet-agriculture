'use client'
import { useLocale } from 'next-intl'
import { usePublished } from '@/components/layout/Published'
import { LoadState } from '@/components/ui/LoadState'
import { Picture } from '@/components/ui/Picture'
import { projects as page } from '@/content/pages'
import { governorates, statuses } from '@/content/projects'
import { cardSizes } from '@/features/news/ArticleCard'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'

/** The project profiles, or a note that they are still to come. */
export function ProjectList({ initial }: { initial: Items['projects'][] | null }) {
  const locale = useLocale()
  const { data: projects, error, retry } = usePublished('projects', initial)
  const label = <p className="k">{page.profiles.label[locale]}</p>
  if (!projects) return <div className="w">{label}<LoadState error={error} retry={retry} /></div>
  if (projects.length === 0) {
    return (
      <div className="w two">
        <div>{label}<h2>{page.profiles.title[locale]}</h2></div>
        <div>
          <p>{page.profiles.text[locale]}</p>
          <Link className="btn s" href="/contact">{page.profiles.link[locale]}</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="w">
      {label}
      <h2>{page.profiles.some[locale]}</h2>
      <ul className="cards" data-cards>
        {projects.map(({ slug, title, governorate, progress, solution, photo }) => (
          <li key={slug}>
            <Picture photo={photo} sizes={cardSizes} />
            <p className="meta">{governorates[governorate][locale]} · {statuses[progress][locale]}</p>
            <h3><Link href={`/projects/${slug}`}>{title[locale]}</Link></h3>
            <p>{solution[locale]}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
