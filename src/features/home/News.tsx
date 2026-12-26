import { useTranslations } from 'next-intl'
import { SectionHead } from '@/components/layout/SectionHead'
import { TextLink } from '@/components/ui/TextLink'
import { articles } from '@/content/news'
import { ArticleCard } from '@/features/news/ArticleCard'

export function News() {
  const t = useTranslations('home')
  return (
    <section data-section="news" className="wrap py-16 text-green md:py-28">
      <SectionHead title={t('newsTitle')} link={<TextLink href="/news">{t('newsLink')}</TextLink>} />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-3">
        {articles.slice(0, 3).map((article) => <ArticleCard key={article.slug} article={article} sizes="(min-width: 48rem) 31vw, 90vw" />)}
      </div>
    </section>
  )
}
