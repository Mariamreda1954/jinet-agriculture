import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import type { Locale } from '@/content/types'
import { ProductView } from '@/features/products/ProductView'
import { isSample } from '@/lib/api'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const product = await getServerContent().get('products', slug)
  return product ? pageMeta({ locale, path: `/products/${slug}`, title: product.title[locale], description: product.summary[locale], image: product.photo }) : {}
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const product = await getServerContent().get('products', slug)
  // In the demo the browser may hold a product that the server does not know.
  if (product === null && !isSample) notFound()
  return (
    <>
      <ProductView key={slug} slug={slug} initial={product ?? null} />
      <CtaBand />
    </>
  )
}
