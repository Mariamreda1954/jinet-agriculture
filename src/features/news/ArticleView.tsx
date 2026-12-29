'use client'
import { useLocale, useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'
import { PublishedItem, usePublished } from '@/components/layout/Published'
import { Picture } from '@/components/ui/Picture'
import { newsPage } from '@/content/pages'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'
import { ArticleCard, ArticleMeta } from './ArticleCard'
import type { ArticleSummary } from './card'

export function ArticleView({ slug, initial, news }: { slug: string; initial: Items['news'] | null; news: ArticleSummary[] | null }) {
  const t = useTranslations('news')
  const locale = useLocale()
  const others = usePublished('news', news).data?.filter((item) => item.slug !== slug).slice(0, 3) ?? []
  return (
    <PublishedItem kind="news" slug={slug} initial={initial}>
      {(article) => (
        <>
          <PageHeader title={article.title[locale]} lead={article.summary[locale]} />
          <section className="sec">
            <div className="w">
              <article className="text">
                <ArticleMeta article={article} />
                <Picture photo={article.photo} className="shot" eager sizes="(max-width: 820px) 90vw, 760px" />
                {article.body[locale].map((text, i) => <p key={i}>{text}</p>)}
              </article>
              <p className="after"><Link href="/news" className="link">{t('back')}</Link></p>
            </div>
          </section>
          {others.length > 0 && (
            <section className="sec panel">
              <div className="w">
                <h2>{newsPage.more[locale]}</h2>
                <ul className="cards">{others.map((item) => <li key={item.slug}><ArticleCard article={item} /></li>)}</ul>
              </div>
            </section>
          )}
        </>
      )}
    </PublishedItem>
  )
}
