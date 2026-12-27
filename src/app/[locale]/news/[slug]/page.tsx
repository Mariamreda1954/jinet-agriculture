import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { Photo } from '@/components/ui/Photo'
import { articles } from '@/content/news'
import { newsPage } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ArticleCard, ArticleMeta } from '@/features/news/ArticleCard'
import { sortArticles } from '@/features/news/sortArticles'
import { Link } from '@/i18n/navigation'
import { readEnv } from '@/lib/env'
import { JsonLd } from '@/components/JsonLd'
import { newsArticle } from '@/content/structuredData'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const article = articles.find((item) => item.slug === slug)
  return article ? pageMeta({ locale, path: `/news/${slug}`, title: article.title[locale], description: article.summary[locale], image: article.image, type: 'article' }) : {}
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const article = articles.find((item) => item.slug === slug)
  if (!article) notFound()
  const t = await getTranslations('news')
  const others = sortArticles(articles, readEnv(process.env).siteEnv).filter((item) => item !== article).slice(0, 3)
  return (
    <>
      <JsonLd data={newsArticle(article, locale)} />
      <PageHeader title={article.title[locale]} lead={article.summary[locale]} />
      <section className="sec">
        <div className="w">
          <article className="text">
            <ArticleMeta article={article} />
            <Photo name={article.image} className="shot" eager sizes="(max-width: 820px) 90vw, 760px" />
            {article.body[locale].map((text) => <p key={text}>{text}</p>)}
          </article>
          <p className="after"><Link href="/news" className="link">{t('back')}</Link></p>
        </div>
      </section>
      <section className="sec panel">
        <div className="w">
          <h2>{newsPage.more[locale]}</h2>
          <ul className="cards">{others.map((item) => <li key={item.slug}><ArticleCard article={item} /></li>)}</ul>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
