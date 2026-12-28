'use client'
import { useLocale, useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'
import { PublishedItem } from '@/components/layout/Published'
import { Gallery } from '@/components/ui/Gallery'
import { Picture } from '@/components/ui/Picture'
import { isShown, ShownFact } from '@/components/ui/ShownFact'
import { productsPage } from '@/content/pages'
import { Link } from '@/i18n/navigation'
import type { Items } from '@/lib/api'
import { formatList, monthName } from '@/lib/format'

export const ProductView = ({ slug, initial }: { slug: string; initial: Items['products'] | null }) => (
  <PublishedItem kind="products" slug={slug} initial={initial}>{(product) => <Details product={product} />}</PublishedItem>
)

function Details({ product }: { product: Items['products'] }) {
  const t = useTranslations('products')
  const locale = useLocale()
  const { slug, title, summary, body, months, varieties, packaging, markets, photo, photos } = product
  return (
    <>
      <PageHeader title={title[locale]} lead={summary[locale]} />
      <section className="sec">
        <div className="w two">
          <div>
            <Picture photo={photo} className="shot" eager sizes="(max-width: 820px) 90vw, 502px" />
            <p className="after"><Link href="/products" className="link">{t('back')}</Link></p>
          </div>
          <div>
            <h2 className="sub">{varieties || packaging ? productsPage.details[locale] : t('season')}</h2>
            {body[locale].map((text, i) => <p key={i} className="after">{text}</p>)}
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
              {varieties && <><dt>{t('varieties')}</dt><dd>{formatList(varieties[locale], locale)}</dd></>}
              {packaging && <><dt>{t('packaging')}</dt><dd>{formatList(packaging[locale], locale)}</dd></>}
              {isShown(markets) && <><dt>{t('markets')}</dt><dd><ShownFact fact={markets}>{(value) => formatList(value[locale], locale)}</ShownFact></dd></>}
            </dl>
            <Link href={`/contact?product=${slug}`} className="btn s">{t('quote')}</Link>
          </div>
        </div>
        <div className="w"><Gallery photos={photos} /></div>
      </section>
    </>
  )
}
