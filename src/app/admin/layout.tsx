import '../globals.css'
import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { fontVariables } from '@/brand/fonts'
import en from '../../../messages/en.json'

export const metadata: Metadata = {
  title: { default: 'Jinet admin', template: '%s | Jinet admin' },
  robots: { index: false, follow: false },
}

/** The admin is in English only, so it has its own page frame outside the languages. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body>
        <NextIntlClientProvider locale="en" messages={en} timeZone="Africa/Cairo">{children}</NextIntlClientProvider>
      </body>
    </html>
  )
}
