import { useTranslations } from 'next-intl'
import { isSample } from '@/lib/api'

/** Shown wherever a visitor could think that something is really sent or saved. */
export function DemoNotice({ className = '' }: { className?: string }) {
  const t = useTranslations('demo')
  if (!isSample) return null
  return <p className={`inline-block bg-yellow px-3 py-1.5 text-sm font-semibold text-black ${className}`}>{t('notice')}</p>
}
