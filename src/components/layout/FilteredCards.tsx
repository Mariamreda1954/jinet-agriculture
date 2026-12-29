'use client'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

type Props = { categories: Record<string, string>; cards: { key: string; category: string; card: ReactNode }[] }

/** Reads the choice from the address. Kept apart, so that the links are not drawn again just when a visitor clicks one. */
function Choice({ onChange }: { onChange: (category: string | null) => void }) {
  const category = useSearchParams().get('category')
  useEffect(() => onChange(category), [category, onChange])
  return null
}

/** Cards with category links. The choice is in the address, so it can be shared and survives a reload. */
export function FilteredCards({ categories, cards }: Props) {
  const [chosen, setChosen] = useState<string | null>(null)
  const t = useTranslations()
  const path = usePathname()
  const category = chosen && Object.hasOwn(categories, chosen) ? chosen : null
  const shown = cards.filter((item) => !category || item.category === category)
  return (
    <>
      <Suspense><Choice onChange={setChosen} /></Suspense>
      <nav aria-label={t('filter.category')} className="filters">
        <Link href={path} scroll={false} aria-current={category ? undefined : 'true'}>{t('ui.all')}</Link>
        {Object.entries(categories).map(([value, label]) => (
          <Link key={value} href={`${path}?category=${value}`} scroll={false} aria-current={category === value ? 'true' : undefined}>{label}</Link>
        ))}
      </nav>
      {shown.length === 0 ? <p className="after">{t('ui.empty')}</p> : (
        <ul className="cards" data-cards>{shown.map(({ key, card }) => <li key={key}>{card}</li>)}</ul>
      )}
    </>
  )
}
