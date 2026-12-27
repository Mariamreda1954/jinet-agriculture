import { useLocale, useTranslations } from 'next-intl'
import PlainLink from 'next/link'
import { Logo } from '@/brand/Logo'
import { company } from '@/content/company'
import { legal } from '@/content/legal'
import { NewsletterForm } from '@/features/newsletter/NewsletterForm'
import { Link } from '@/i18n/navigation'

const explore = ['about', 'services', 'projects', 'products', 'sustainability', 'news', 'careers', 'contact'] as const
const legalPages = ['privacy', 'terms', 'cookies'] as const

export function Footer() {
  const t = useTranslations()
  const locale = useLocale()
  const { address, phone, fax } = company.contact
  return (
    <footer className="foot">
      <div className="w cols">
        <div>
          <Link href="/" className="logo"><Logo locale={locale} variant="full" /></Link>
          <NewsletterForm />
        </div>
        <nav aria-label={t('footer.explore')}>
          <p className="t">{t('footer.explore')}</p>
          <ul>{explore.map((name) => <li key={name}><Link href={`/${name}`}>{t(`nav.${name}`)}</Link></li>)}</ul>
        </nav>
        <div>
          <p className="t">{t('footer.headOffice')}</p>
          <p className="addr">{address[locale]}</p>
          <p>{t('footer.phone')} <a href={`tel:${phone.replaceAll(' ', '')}`}><bdi dir="ltr">{phone}</bdi></a></p>
          <p>{t('footer.fax')} <bdi dir="ltr">{fax}</bdi></p>
        </div>
      </div>
      <div className="w strip">
        <p>{t('footer.rights', { year: String(new Date().getFullYear()) })}</p>
        <nav aria-label={t('footer.legal')}>
          <ul>{legalPages.map((name) => <li key={name}><Link href={`/${name}`}>{legal[name].title[locale]}</Link></li>)}</ul>
        </nav>
        {/* The admin has no language in its address. */}
        <p><PlainLink href="/admin/login" prefetch={false}>{t('footer.login')}</PlainLink></p>
      </div>
    </footer>
  )
}
