'use client'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { getApi } from '@/lib/api'
import { useAdminData } from './useAdminData'

/** A convenience, not protection: the backend must refuse every admin request without a session. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const t = useTranslations('ui')
  const { state, reload } = useAdminData('me', () => getApi().auth.me())
  if (state === 'ready') return children
  if (state === 'loading') return <p role="status" className="p-8">{t('loading')}</p>
  return (
    <Notice look="error" className="m-8">
      <p className="mb-3">{t('error')}</p>
      <Button look="outline" onClick={reload}>{t('retry')}</Button>
    </Notice>
  )
}
