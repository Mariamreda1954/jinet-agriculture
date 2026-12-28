import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import type { Fact } from '@/content/types'
import { readEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'
import { ToConfirm } from './ShownFact'

/** Server component: it reads SITE_ENV, which the browser never sees. */
export function FactValue<T>({ fact, children }: { fact: Fact<T>; children: (value: T) => ReactNode }) {
  const t = useTranslations('ui')
  const visible = visibleFact(fact, readEnv(process.env).siteEnv)
  if (!visible) return null
  return (
    <>
      {children(visible.value)}
      {visible.needsConfirming && <ToConfirm label={t('toConfirm')} />}
    </>
  )
}
