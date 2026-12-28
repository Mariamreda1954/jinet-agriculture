import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { useTranslations } from 'next-intl'
import { Suspense } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { company } from '@/content/company'
import { contact } from '@/content/pages'
import type { Locale } from '@/content/types'
import { ContactForm, ContactFormForProduct } from '@/features/contact/ContactForm'
import { getServerContent } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return pageMeta({ locale, path: '/contact', title: contact.title[locale], description: contact.lead[locale] })
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const products = await getServerContent().list('products')
  return (
    <>
      <PageHeader title={contact.title[locale]} lead={contact.lead[locale]} />
      <section className="sec">
        <div className="w two">
          <Office locale={locale} />
          <Suspense fallback={<ContactForm subjects={contact.subjects[locale]} />}>
            <ContactFormForProduct subjects={contact.subjects[locale]} products={products && products.map(({ slug, title }) => ({ slug, title }))} />
          </Suspense>
        </div>
      </section>
    </>
  )
}

function Office({ locale }: { locale: Locale }) {
  const t = useTranslations('contact')
  const { address, phone, fax } = company.contact
  return (
    <dl className="info">
      <div><dt>{t('headOffice')}</dt><dd className="addr">{address[locale]}</dd></div>
      <div><dt>{t('phone')}</dt><dd><a href={`tel:${phone.replaceAll(' ', '')}`}><bdi dir="ltr">{phone}</bdi></a></dd></div>
      <div><dt>{t('fax')}</dt><dd><bdi dir="ltr">{fax}</bdi></dd></div>
      <div><dt>{t('website')}</dt><dd><bdi dir="ltr">{contact.website}</bdi></dd></div>
    </dl>
  )
}
