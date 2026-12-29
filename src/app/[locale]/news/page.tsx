import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { newsPage } from '@/content/pages'
import type { Locale } from '@/content/types'
import { toCard } from '@/features/news/card'
import { NewsList } from '@/features/news/NewsList'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/news', title: newsPage.title[locale], description: newsPage.lead[locale] })
}

export default async function NewsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const news = await getServerContent().list('news')
  return (
    <>
      <PageHeader title={newsPage.title[locale]} lead={newsPage.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{newsPage.list.label[locale]}</p>
          <h2>{newsPage.list.title[locale]}</h2>
          <NewsList initial={news && news.map(toCard)} />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
