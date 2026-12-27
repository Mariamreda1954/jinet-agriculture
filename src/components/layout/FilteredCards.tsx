'use client'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

type Props = { categories: Record<string, string>; cards: { key: string; category: string; card: ReactNode }[] }

function Cards({ categories, cards, chosen }: Props & { chosen: string | null }) {
  const t = useTranslations()
  const path = usePathname()
  const category = chosen && Object.hasOwn(categories, chosen) ? chosen : null
  return (
    <>
      <nav aria-label={t('filter.category')} className="filters">
        <Link href={path} scroll={false} aria-current={category ? undefined : 'true'}>{t('ui.all')}</Link>
        {Object.entries(categories).map(([value, label]) => (
          <Link key={value} href={`${path}?category=${value}`} scroll={false} aria-current={category === value ? 'true' : undefined}>{label}</Link>
        ))}
      </nav>
      <ul className="cards" data-cards>
        {cards.filter((item) => !category || item.category === category).map(({ key, card }) => <li key={key}>{card}</li>)}
      </ul>
    </>
  )
}
const Chosen = (props: Props) => <Cards {...props} chosen={useSearchParams().get('category')} />

/** Cards with category links. The choice is in the address, so it can be shared and survives a reload. */
export const FilteredCards = (props: Props) => <Suspense fallback={<Cards {...props} chosen={null} />}><Chosen {...props} /></Suspense>
