'use client'
import { useTranslations } from 'next-intl'
import { Button } from './Button'

type Props = { page: number; pageSize: number; total: number; onChange: (page: number) => void }

export function Pagination({ page, pageSize, total, onChange }: Props) {
  const t = useTranslations('ui')
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages === 1) return null
  return (
    <nav aria-label={t('pagination')} className="mt-6 flex flex-wrap items-center gap-4">
      <Button look="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>{t('previous')}</Button>
      <p aria-live="polite">{t('pageOf', { page, pages })}</p>
      <Button look="outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>{t('next')}</Button>
    </nav>
  )
}
