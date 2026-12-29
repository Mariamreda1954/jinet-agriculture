'use client'
import { useLocale } from 'next-intl'
import { FilteredCards } from '@/components/layout/FilteredCards'
import { PublishedList } from '@/components/layout/Published'
import { newsCategories } from '@/content/news'
import { inLanguage } from '@/lib/format'
import { ArticleCard } from './ArticleCard'
import type { ArticleSummary } from './card'

export function NewsList({ initial }: { initial: ArticleSummary[] | null }) {
  const locale = useLocale()
  return (
    <PublishedList kind="news" initial={initial}>
      {(articles) => <FilteredCards categories={inLanguage(newsCategories, locale)} cards={articles.map((article) => ({ key: article.slug, category: article.category, card: <ArticleCard article={article} /> }))} />}
    </PublishedList>
  )
}
