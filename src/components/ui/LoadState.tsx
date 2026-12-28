'use client'
import { useTranslations } from 'next-intl'
import type { ApiError } from '@/lib/api'

/** Shown while a list or page loads, and when it cannot be loaded. */
export function LoadState({ error, retry }: { error?: ApiError; retry: () => void }) {
  const t = useTranslations('ui')
  if (!error) return <p role="status">{t('loading')}</p>
  return <div role="alert"><p>{t('error')}</p><button type="button" className="btn s" onClick={retry}>{t('retry')}</button></div>
}
