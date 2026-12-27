import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/layout/CtaBand'
import { PageHeader } from '@/components/layout/PageHeader'
import { FactValue } from '@/components/ui/FactValue'
import { Photo } from '@/components/ui/Photo'
import { productsPage } from '@/content/pages'
import { products, type Product } from '@/content/products'
import type { Locale } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'
import { formatList, monthName } from '@/lib/format'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

export const generateStaticParams = () => products.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const product = products.find((item) => item.slug === slug)
  return product ? pageMeta({ locale, path: `/products/${slug}`, title: product.title[locale], description: product.summary[locale], image: product.image }) : {}
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const product = products.find((item) => item.slug === slug)
  if (!product) notFound()
  return (
    <>
      <PageHeader title={product.title[locale]} lead={product.summary[locale]} />
      <Details product={product} locale={locale} />
      <CtaBand />
    </>
  )
}

function Details({ product, locale }: { product: Product; locale: Locale }) {
  const t = useTranslations('products')
  const { slug, body, months, varieties, packaging, markets, image, gallery } = product
  return (
    <section className="sec">
      <div className="w two">
        <div>
          <Photo name={image} className="shot" eager sizes="(max-width: 820px) 90vw, 502px" />
          <p className="after"><Link href="/products" className="link">{t('back')}</Link></p>
        </div>
        <div>
          <h2 className="sub">{productsPage.details[locale]}</h2>
          {body[locale].map((text) => <p key={text} className="after">{text}</p>)}
          <dl className="facts">
            <dt>{t('season')}</dt>
            <dd>
              <ul className="months" aria-label={t('season')}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
                  const on = months.includes(month)
                  return <li key={month} className={on ? 'on' : undefined}>{monthName(month, locale, 'short')} <span className="sr-only">{on ? t('available') : t('notAvailable')}</span></li>
                })}
              </ul>
              {t('availableIn', { months: formatList(months.map((month) => monthName(month, locale)), locale) })}
            </dd>
            <dt>{t('varieties')}</dt><dd>{formatList(varieties[locale], locale)}</dd>
            <dt>{t('packaging')}</dt><dd>{formatList(packaging[locale], locale)}</dd>
            {visibleFact(markets, readEnv(process.env).siteEnv) && <><dt>{t('markets')}</dt><dd><FactValue fact={markets}>{(value) => formatList(value[locale], locale)}</FactValue></dd></>}
          </dl>
          <Link href={`/contact?product=${slug}`} className="btn s">{t('quote')}</Link>
        </div>
      </div>
      <div className="w">
        <div className="gal even">{gallery.slice(0, 3).map((name, i) => <Photo key={name} name={name} className={i === 0 ? 'tall' : undefined} sizes="(max-width: 760px) 50vw, 470px" />)}</div>
      </div>
    </section>
  )
}
