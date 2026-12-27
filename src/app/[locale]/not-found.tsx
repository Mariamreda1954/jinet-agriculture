import { useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'
import { Link } from '@/i18n/navigation'

export default function NotFound() {
  const t = useTranslations('notFound')
  return <PageHeader title={t('title')} lead={t('text')}><Link href="/" className="btn">{t('home')}</Link></PageHeader>
}
