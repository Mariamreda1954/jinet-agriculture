import { render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactElement } from 'react'
import type { Locale } from '@/content/types'
import ar from '../../messages/ar.json'
import en from '../../messages/en.json'

/** Renders with real translations, as the site does. */
export function renderWithIntl(ui: ReactElement, locale: Locale = 'en') {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === 'ar' ? ar : en} timeZone="Africa/Cairo">{ui}</NextIntlClientProvider>,
  )
}
