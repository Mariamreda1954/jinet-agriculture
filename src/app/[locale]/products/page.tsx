import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { FilteredCards } from '@/components/layout/FilteredCards'
import { PageHeader } from '@/components/layout/PageHeader'
import { Photo } from '@/components/ui/Photo'
import { productsPage } from '@/content/pages'
import { productCategories, products } from '@/content/products'
import type { Locale } from '@/content/types'
import { cardSizes } from '@/features/news/ArticleCard'
import { Link } from '@/i18n/navigation'
import { inLanguage } from '@/lib/format'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/products', title: productsPage.title[locale], description: productsPage.lead[locale] })
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const cards = products.map(({ slug, title, category, summary, image }) => ({
    key: slug,
    category,
    card: <><Photo name={image} sizes={cardSizes} /><h3><Link href={`/products/${slug}`}>{title[locale]}</Link></h3><p>{summary[locale]}</p></>,
  }))
  return (
    <>
      <PageHeader title={productsPage.title[locale]} lead={productsPage.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{productsPage.list.label[locale]}</p>
          <h2>{productsPage.list.title[locale]}</h2>
          <FilteredCards categories={inLanguage(productCategories, locale)} cards={cards} />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
