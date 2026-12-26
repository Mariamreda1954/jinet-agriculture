import { useLocale } from 'next-intl'
import { Brackets, type BracketTone } from '@/brand/Brackets'
import { FruitShape } from '@/brand/FruitShape'
import { productCategories, type Product } from '@/content/products'
import { Link } from '@/i18n/navigation'

/** Surface, text and bracket colours that the manual shows together (pages 34 to 36). */
export const panelLooks = {
  green: { surface: 'bg-green text-lime', tone: 'lime' },
  lime: { surface: 'bg-lime text-brown', tone: 'brown' },
  greige: { surface: 'bg-greige text-green', tone: 'green' },
  brown: { surface: 'bg-brown text-greige', tone: 'greige' },
} satisfies Record<string, { surface: string; tone: BracketTone }>

export function ProductPanel({ product, look }: { product: Product; look: keyof typeof panelLooks }) {
  const locale = useLocale()
  const { surface, tone } = panelLooks[look]
  return (
    <article className={`group relative p-4 md:p-5 ${surface}`}>
      <Brackets tone={tone} className="flex h-full min-h-80 flex-col justify-between gap-8 py-5 lg:min-h-112">
        <div>
          <p className="font-subtitle">{productCategories[product.category][locale]}</p>
          <h3 className="text-heading">
            <Link href={`/products/${product.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{product.title[locale]}</Link>
          </h3>
        </div>
        {product.shape && <FruitShape kind={product.shape} className="mx-auto max-h-56 w-full max-w-60 transition-transform duration-500 group-hover:-translate-y-2" />}
      </Brackets>
    </article>
  )
}
