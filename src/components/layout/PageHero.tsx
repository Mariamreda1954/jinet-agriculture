import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Brackets } from '@/brand/Brackets'
import type { SiteImage } from '@/content/types'
import { Link } from '@/i18n/navigation'

export type Crumb = { label: string; href?: string }
type Props = { title: string; intro?: string; image?: SiteImage; crumbs?: Crumb[]; children?: ReactNode }

export function PageHero({ title, intro, image, crumbs = [], children }: Props) {
  const t = useTranslations('nav')
  const locale = useLocale()
  return (
    <section className={`grid bg-green text-white ${image ? 'lg:grid-cols-[1.1fr_1fr]' : ''}`}>
      <div className="wrap flex flex-col justify-between gap-12 py-8 lg:py-10">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap gap-x-3 text-sm">
            {[{ label: t('home'), href: '/' }, ...crumbs].map((crumb: Crumb, i, list) => (
              <li key={crumb.label} className="flex gap-3">
                {crumb.href ? <Link href={crumb.href} className="underline underline-offset-4">{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
                {i < list.length - 1 && <span aria-hidden="true">/</span>}
              </li>
            ))}
          </ol>
        </nav>
        <Brackets tone="lime" className="py-6 md:py-10">
          <h1 className="max-w-[18ch] text-display text-lime">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl font-subtitle text-xl">{intro}</p>}
          {children}
        </Brackets>
      </div>
      {image && (
        <div className="relative min-h-72">
          <Image src={image.src} alt={image.alt[locale]} fill priority sizes="(min-width: 64rem) 48vw, 100vw" className="object-cover" />
        </div>
      )}
    </section>
  )
}
