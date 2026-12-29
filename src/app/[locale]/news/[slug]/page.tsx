import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import { CtaBand } from '@/components/layout/CtaBand'
import { newsArticle } from '@/content/structuredData'
import type { Locale } from '@/content/types'
import { ArticleView } from '@/features/news/ArticleView'
import { toCard } from '@/features/news/card'
import { isSample } from '@/lib/api'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const article = await getServerContent().get('news', slug)
  return article ? pageMeta({ locale, path: `/news/${slug}`, title: article.title[locale], description: article.summary[locale], image: article.photo, type: 'article' }) : {}
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const content = getServerContent()
  const [article, news] = await Promise.all([content.get('news', slug), content.list('news')])
  // In the demo the browser may hold an article that the server does not know.
  if (article === null && !isSample) notFound()
  return (
    <>
      {article && <JsonLd data={newsArticle(article, locale)} />}
      <ArticleView key={slug} slug={slug} initial={article ?? null} news={news && news.map(toCard)} />
      <CtaBand />
    </>
  )
}
