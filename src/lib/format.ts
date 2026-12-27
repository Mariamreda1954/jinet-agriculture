import type { Locale } from '@/content/types'

/** 2 November 2026 · 2 نوفمبر 2026. Western digits in both, as on the live site. */
export function formatDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}

/** 21 Dec 2026, 00:30. For the admin, in Cairo time. */
export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(iso))
