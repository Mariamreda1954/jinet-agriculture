import '../globals.css'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { fontVariables } from '@/brand/fonts'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { routing } from '@/i18n/routing'

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider>
          <Header />
          <main id="content" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
