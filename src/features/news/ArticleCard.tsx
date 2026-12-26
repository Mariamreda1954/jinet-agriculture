import { useLocale } from 'next-intl'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { newsCategories, type Article } from '@/content/news'
import { Link } from '@/i18n/navigation'
import { formatDate } from '@/lib/format'

export function ArticleCard({ article, sizes }: { article: Article; sizes: string }) {
  const locale = useLocale()
  return (
    <article className="group relative">
      <div className="relative mb-4 aspect-3/2 overflow-hidden">
        <Photo name={article.image} sizes={sizes} decorative className="transition-transform duration-500 group-hover:scale-103" />
      </div>
      <p className="text-sm text-brown">
        {newsCategories[article.category][locale]}
        <FactValue fact={article.date}>{(date) => <>{locale === 'ar' ? '، ' : ', '}<time dateTime={date}>{formatDate(date, locale)}</time></>}</FactValue>
      </p>
      <h3 className="mt-1 text-heading">
        <Link href={`/news/${article.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{article.title[locale]}</Link>
      </h3>
    </article>
  )
}
