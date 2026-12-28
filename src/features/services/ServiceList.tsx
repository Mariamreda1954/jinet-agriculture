'use client'
import { useLocale, useTranslations } from 'next-intl'
import { LoadState } from '@/components/ui/LoadState'
import { services as page } from '@/content/pages'
import { Link } from '@/i18n/navigation'
import type { ServiceLink } from './toLinks'
import { useServiceLinks } from './useServiceLinks'

const number = (index: number) => String(index + 1).padStart(2, '0')

/** The numbered services, on the home and Services pages. titled: with the heading above them. */
export function ServiceList({ initial, titled = false }: { initial: ServiceLink[] | null; titled?: boolean }) {
  const t = useTranslations('ui')
  const locale = useLocale()
  const { data: services, error, retry } = useServiceLinks(initial)
  return (
    <>
      {titled && <h2>{(services?.length === 6 ? page.list.title : page.list.anyNumber)[locale]}</h2>}
      {!services ? <div className="after"><LoadState error={error} retry={retry} /></div> : services.length === 0 ? <p className="after">{t('empty')}</p> : (
        <ol className="svc" data-services>
          {services.map(({ slug, title, listTitle, listText }, i) => <li key={slug}><b>{number(i)}</b><h3><Link href={`/services/${slug}`}>{(listTitle ?? title)[locale]}</Link></h3><p>{listText[locale]}</p></li>)}
        </ol>
      )}
    </>
  )
}

/** The same services as a strip, on the Projects page. It is decoration there, so without services it is left out. */
export function ServiceStrip({ initial }: { initial: ServiceLink[] | null }) {
  const locale = useLocale()
  const { data: services } = useServiceLinks(initial)
  if (!services?.length) return null
  return (
    <ol className="chain" data-services>
      {services.map(({ slug, title, listTitle }, i) => <li key={slug}><b>{number(i)}</b><h3>{(listTitle ?? title)[locale]}</h3></li>)}
    </ol>
  )
}
