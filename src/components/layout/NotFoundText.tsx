import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { PageHeader } from './PageHeader'

export function NotFoundText() {
  const t = useTranslations('notFound')
  return <PageHeader title={t('title')} lead={t('text')}><Link href="/" className="btn">{t('home')}</Link></PageHeader>
}
