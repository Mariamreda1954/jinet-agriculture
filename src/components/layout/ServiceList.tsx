import { useLocale } from 'next-intl'
import { chain } from '@/content/pages'
import { Link } from '@/i18n/navigation'

/** The six numbered services, on the home and Services pages. */
export function ServiceList() {
  const locale = useLocale()
  return (
    <ol className="svc" data-services>
      {chain.map(({ slug, title, text }, i) => <li key={slug}><b>0{i + 1}</b><h3><Link href={`/services/${slug}`}>{title[locale]}</Link></h3><p>{text[locale]}</p></li>)}
    </ol>
  )
}
