import type { Locale } from '@/content/types'

/** 2 November 2026 · 2 نوفمبر 2026. Western digits in both, as on the live site. */
export function formatDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}
