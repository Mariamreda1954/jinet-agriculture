import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { productsPage } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ProductList } from '@/features/products/ProductList'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/products', title: productsPage.title[locale], description: productsPage.lead[locale] })
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const products = await getServerContent().list('products')
  return (
    <>
      <PageHeader title={productsPage.title[locale]} lead={productsPage.lead[locale]} />
      <section className="sec">
        <div className="w">
          <p className="k">{productsPage.list.label[locale]}</p>
          <h2>{productsPage.list.title[locale]}</h2>
          <ProductList initial={products} />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
