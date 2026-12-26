import { useTranslations } from 'next-intl'
import { SectionHead } from '@/components/layout/SectionHead'
import { TextLink } from '@/components/ui/TextLink'
import { products } from '@/content/products'
import { ProductPanel } from '@/features/products/ProductPanel'

/** One product for each brand surface, each with its own shape from the manual. */
const panels = [['carrots', 'brown'], ['pomegranates', 'lime'], ['tomatoes', 'greige'], ['valencia-oranges', 'green']] as const

export function Products() {
  const t = useTranslations('home')
  return (
    <section data-section="products">
      <div className="wrap text-green">
        <SectionHead title={t('productsTitle')} text={t('productsText')} link={<TextLink href="/products">{t('productsLink')}</TextLink>} />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4">
        {panels.map(([slug, look]) => <ProductPanel key={slug} product={products.find((p) => p.slug === slug)!} look={look} />)}
      </div>
    </section>
  )
}
