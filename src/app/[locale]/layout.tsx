import '../globals.css'
import './site.css'
import type { Metadata } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { fontVariables } from '@/brand/fonts'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { themeScript } from '@/components/layout/themeScript'
import type { Locale } from '@/content/types'
import { routing } from '@/i18n/routing'
import { toLinks } from '@/features/services/toLinks'
import { getServerContent } from '@/lib/api/server'
import { readEnv } from '@/lib/env'

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale: locale as Locale, namespace: 'site' })
  const { siteEnv, siteUrl } = readEnv(process.env)
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t('name'), template: `%s – ${t('short')}` },
    description: t('description'),
    robots: siteEnv === 'production' ? undefined : { index: false, follow: false },
  }
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const services = await getServerContent().list('services')
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <NextIntlClientProvider>
          <Header services={services && toLinks(services)} />
          <main id="content" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
