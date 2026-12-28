import type { L, Locale } from '@/content/types'

/** 2 November 2026 · 2 نوفمبر 2026. Western digits in both, as on the live site. */
export function formatDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}

/** 21 Dec 2026, 00:30. For the admin, in Cairo time. */
export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(iso))

const tag = (locale: Locale) => (locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB')

/** 1 is January. */
export const monthName = (month: number, locale: Locale, style: 'long' | 'short' = 'long') =>
  new Intl.DateTimeFormat(tag(locale), { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2026, month - 1, 1)))

export const formatList = (items: string[], locale: Locale) => new Intl.ListFormat(tag(locale), { type: 'conjunction' }).format(items)

/** { fruits: { en, ar } } becomes { fruits: 'Fruits' }. */
export const inLanguage = (labels: Record<string, L>, locale: Locale): Record<string, string> =>
  Object.fromEntries(Object.entries(labels).map(([key, label]) => [key, label[locale]]))

/** 1,250 in both languages. */
export const formatNumber = (value: number, locale: Locale) => new Intl.NumberFormat(tag(locale)).format(value)
