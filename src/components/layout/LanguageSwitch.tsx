'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

/** The filters in the address are only known in the browser, so they arrive after the page is drawn. */
function Query({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString()
  useEffect(() => onChange(query), [onChange, query])
  return null
}

/**
 * Keeps the visitor on the same page, with the same filters. The link itself must stay outside Suspense:
 * inside, it was replaced while the page woke up, and a tap at that moment was lost.
 */
export function LanguageSwitch() {
  const t = useTranslations('language')
  const other = useLocale() === 'en' ? 'ar' : 'en'
  const path = usePathname()
  const [query, setQuery] = useState('')
  return (
    <>
      <Link href={`${path}${query ? `?${query}` : ''}`} locale={other} lang={other} hrefLang={other} className="lang">
        {t('switch')}
      </Link>
      <Suspense fallback={null}><Query onChange={setQuery} /></Suspense>
    </>
  )
}
