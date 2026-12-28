'use client'
import { useLocale } from 'next-intl'
import { FilteredCards } from '@/components/layout/FilteredCards'
import { PublishedList } from '@/components/layout/Published'
import { Picture } from '@/components/ui/Picture'
import { productCategories } from '@/content/products'
import { cardSizes } from '@/features/news/ArticleCard'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'
import { inLanguage } from '@/lib/format'

export function ProductList({ initial }: { initial: Items['products'][] | null }) {
  const locale = useLocale()
  const card = ({ slug, title, category, summary, photo }: Items['products']) => ({
    key: slug,
    category,
    card: <><Picture photo={photo} sizes={cardSizes} /><h3><Link href={`/products/${slug}`}>{title[locale]}</Link></h3><p>{summary[locale]}</p></>,
  })
  return (
    <PublishedList kind="products" initial={initial}>
      {(products) => <FilteredCards categories={inLanguage(productCategories, locale)} cards={products.map(card)} />}
    </PublishedList>
  )
}
