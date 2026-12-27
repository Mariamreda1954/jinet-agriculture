import { useLocale, useTranslations } from 'next-intl'
import { Logo } from '@/brand/Logo'
import { company } from '@/content/company'
import { Link } from '@/i18n/navigation'

const explore = ['about', 'services', 'projects', 'contact'] as const

export function Footer() {
  const t = useTranslations()
  const locale = useLocale()
  const { address, phone, fax } = company.contact
  return (
    <footer className="foot">
      <div className="w">
        <div>
          <Link href="/" className="logo"><Logo locale={locale} variant="full" /></Link>
          <p>{t('footer.subsidiary')}</p>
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
          <p className="copy">{t('footer.rights', { year: String(new Date().getFullYear()) })}</p>
        </div>
      </div>
    </footer>
  )
}
