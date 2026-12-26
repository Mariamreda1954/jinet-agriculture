'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

function SwitchLink({ query }: { query: string }) {
  const t = useTranslations('language')
  const other = useLocale() === 'en' ? 'ar' : 'en'
  const path = usePathname()
  return (
    <Link href={`${path}${query ? `?${query}` : ''}`} locale={other} lang={other} hrefLang={other} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
      {t('switch')}
    </Link>
  )
}
const WithQuery = () => <SwitchLink query={useSearchParams().toString()} />

/** Keeps the visitor on the same page, with the same filters. */
export const LanguageSwitch = () => <Suspense fallback={<SwitchLink query="" />}><WithQuery /></Suspense>
