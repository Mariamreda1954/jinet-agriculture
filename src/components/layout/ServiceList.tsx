import { useLocale } from 'next-intl'
import { chain } from '@/content/pages'

/** The five numbered services, on the home and Services pages. */
export function ServiceList() {
  const locale = useLocale()
  return (
    <ol className="svc" data-services>
      {chain.map(({ title, text }, i) => <li key={title.en}><b>0{i + 1}</b><h3>{title[locale]}</h3><p>{text[locale]}</p></li>)}
    </ol>
  )
}
