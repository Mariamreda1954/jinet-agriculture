import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { connection } from 'next/server'
import { PageHeader } from '@/components/layout/PageHeader'
import { company } from '@/content/company'
import { careersPage as page } from '@/content/pages'
import type { Locale } from '@/content/types'
import { CareerList } from '@/features/careers/CareerList'
import { Link } from '@/i18n/navigation'
import { getServerCareers } from '@/lib/api/server'
import { pageMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: Locale }> }
const { title, intro, why, reasons } = company.careers

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nav' })
  return pageMeta({ locale, path: '/careers', title: t('careers'), description: intro[locale] })
}

export default async function CareersPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  // Jobs change at any time, so this page is made for each visit.
  await connection()
  const t = await getTranslations('careers')
  // If the backend does not answer, the page still opens and the list offers to try again.
  const careers = await getServerCareers().list().catch(() => null)
  return (
    <>
      <PageHeader title={title[locale]} lead={intro[locale]} />
      <section className="sec">
        <div className="w two">
          <div><p className="k">{page.why.label[locale]}</p><h2>{page.why.title[locale]}</h2></div>
          <p>{why[locale]}</p>
        </div>
        <div className="w">
          <div className="vals">{reasons.map((reason) => <div key={reason.title.en}><h3>{reason.title[locale]}</h3><p>{reason.text[locale]}</p></div>)}</div>
        </div>
      </section>
      <section className="sec panel" id="jobs">
        <div className="w">
          <p className="k">{page.jobs.label[locale]}</p>
          <h2>{page.jobs.title[locale]}</h2>
          <CareerList initial={careers} />
        </div>
      </section>
      <section className="sec">
        <div className="w two">
          <div><p className="k">{page.general.label[locale]}</p><h2>{page.general.title[locale]}</h2></div>
          <div><p>{page.general.text[locale]}</p><Link href="/careers/apply" className="btn s">{t('general')}</Link></div>
        </div>
      </section>
    </>
  )
}
