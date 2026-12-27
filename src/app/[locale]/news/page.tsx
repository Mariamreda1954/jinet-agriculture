import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { FilteredCards } from '@/components/layout/FilteredCards'
import { PageHeader } from '@/components/layout/PageHeader'
import { articles, newsCategories } from '@/content/news'
import { newsPage } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ArticleCard } from '@/features/news/ArticleCard'
import { sortArticles } from '@/features/news/sortArticles'
import { readEnv } from '@/lib/env'
import { inLanguage } from '@/lib/format'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/news', title: newsPage.title[locale], description: newsPage.lead[locale] })
}

export default async function NewsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const cards = sortArticles(articles, readEnv(process.env).siteEnv).map((article) => ({ key: article.slug, category: article.category, card: <ArticleCard article={article} /> }))
  return (
    <>
      <PageHeader title={newsPage.title[locale]} lead={newsPage.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{newsPage.list.label[locale]}</p>
          <h2>{newsPage.list.title[locale]}</h2>
          <FilteredCards categories={inLanguage(newsCategories, locale)} cards={cards} />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
