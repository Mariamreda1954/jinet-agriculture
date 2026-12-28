import { useLocale } from 'next-intl'
import { Picture } from '@/components/ui/Picture'
import { ShownFact } from '@/components/ui/ShownFact'
import { newsCategories } from '@/content/news'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'
import { formatDate } from '@/lib/format'

export const cardSizes = '(max-width: 600px) 90vw, (max-width: 900px) 45vw, 368px'
type Article = Items['news']

export function ArticleMeta({ article }: { article: Article }) {
  const locale = useLocale()
  return (
    <p className="meta">
      {newsCategories[article.category][locale]}
      <ShownFact fact={article.date}>{(date) => <> · <time dateTime={date}>{formatDate(date, locale)}</time></>}</ShownFact>
    </p>
  )
}

export function ArticleCard({ article }: { article: Article }) {
  const locale = useLocale()
  return (
    <>
      <Picture photo={article.photo} sizes={cardSizes} />
      <ArticleMeta article={article} />
      <h3><Link href={`/news/${article.slug}`}>{article.title[locale]}</Link></h3>
      <p>{article.summary[locale]}</p>
    </>
  )
}
