import { useLocale } from 'next-intl'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { newsCategories, type Article } from '@/content/news'
import { Link } from '@/i18n/navigation'
import { formatDate } from '@/lib/format'

export const cardSizes = '(max-width: 600px) 90vw, (max-width: 900px) 45vw, 368px'

export function ArticleMeta({ article }: { article: Article }) {
  const locale = useLocale()
  return (
    <p className="meta">
      {newsCategories[article.category][locale]}
      <FactValue fact={article.date}>{(date) => <> · <time dateTime={date}>{formatDate(date, locale)}</time></>}</FactValue>
    </p>
  )
}

export function ArticleCard({ article }: { article: Article }) {
  const locale = useLocale()
  return (
    <>
      <Photo name={article.image} sizes={cardSizes} />
      <ArticleMeta article={article} />
      <h3><Link href={`/news/${article.slug}`}>{article.title[locale]}</Link></h3>
      <p>{article.summary[locale]}</p>
    </>
  )
}
