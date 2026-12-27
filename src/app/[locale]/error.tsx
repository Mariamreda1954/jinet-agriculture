'use client'
import { useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'

/** Shown when a page breaks. The menu and footer stay. Next.js itself logs the cause. */
export default function CrashedPage({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations('crash')
  return <PageHeader title={t('title')} lead={t('text')}><button type="button" className="btn" onClick={() => retry()}>{t('again')}</button></PageHeader>
}
