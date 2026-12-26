import { useLocale, useTranslations } from 'next-intl'
import { Logo } from '@/brand/Logo'
import { company } from '@/content/company'
import { Link } from '@/i18n/navigation'
import { NewsletterPlaceholder } from './NewsletterPlaceholder'

const explore = ['about', 'sustainability', 'services', 'projects', 'products', 'news', 'careers', 'contact'] as const
const legal = ['privacy', 'terms', 'cookies'] as const

export function Footer() {
  const t = useTranslations()
  const locale = useLocale()
  const { contact } = company
  const row = 'inline-block py-1 underline-offset-4 hover:underline'
  return (
    <footer className="bg-green text-white">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.2fr_1.2fr]">
        <div>
          <Logo locale={locale} tone="lime" variant="full" className="w-40" />
          <p className="mt-6 max-w-xs font-subtitle text-lg">{t('site.tagline')}</p>
        </div>
        <nav aria-label={t('footer.explore')}>
          <ul>{explore.map((name) => <li key={name}><Link href={`/${name}`} className={row}>{t(`nav.${name}`)}</Link></li>)}</ul>
        </nav>
        <address className="not-italic">
          <h2 className="mb-2 text-heading text-lime">{t('footer.headOffice')}</h2>
          <p className="max-w-60">{contact.address[locale]}</p>
          <p className="mt-3">{t('footer.phone')} <a href={`tel:${contact.phone.replaceAll(' ', '')}`} className={row}><bdi dir="ltr">{contact.phone}</bdi></a></p>
          <p>{t('footer.fax')} <bdi dir="ltr">{contact.fax}</bdi></p>
          <p><a href={`mailto:${contact.email}`} className={row}>{contact.email}</a></p>
        </address>
        <NewsletterPlaceholder />
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-white/30 py-6 text-sm">
        <p>{t('footer.rights', { year: String(new Date().getFullYear()) })}</p>
        <nav aria-label={t('footer.legal')}>
          <ul className="flex flex-wrap gap-x-6">{legal.map((name) => <li key={name}><Link href={`/${name}`} className={row}>{t(`footer.${name}`)}</Link></li>)}</ul>
        </nav>
      </div>
    </footer>
  )
}
