'use client'
import { useLocale, useTranslations } from 'next-intl'
import { PageHeader } from '@/components/layout/PageHeader'
import { Link } from '@/i18n/navigation'
import { getApi, type Career } from '@/lib/api'
import { ApplicationForm } from './ApplicationForm'
import { careerText } from './careerText'
import { LoadState } from '@/components/ui/LoadState'
import { useFresh } from '@/lib/useFresh'

export function CareerDetail({ id, initial }: { id: string; initial: Career | null }) {
  const t = useTranslations('careers')
  const nav = useTranslations('nav')
  const locale = useLocale()
  const { data: career, error, retry } = useFresh(initial, () => getApi().careers.get(id))
  const back = <Link href="/careers" className="btn">{t('back')}</Link>

  if (!career && error?.code === 'not_found') return <PageHeader title={t('notFound')} lead={t('notFoundText')}>{back}</PageHeader>
  if (!career) {
    return <><PageHeader title={nav('careers')} lead="" /><section className="sec"><div className="w"><LoadState error={error} retry={retry} /></div></section></>
  }
  const text = careerText(career, locale)
  return (
    <>
      <PageHeader title={text.title} lead={[text.section, text.location, t(career.type)].join(' · ')} />
      <section className="sec">
        <div className="w two">
          <div className="job">
            {(['responsibilities', 'skills', 'qualifications'] as const).map((part) => (
              <div key={part}><h2>{t(part)}</h2><ul>{text[part].map((line) => <li key={line}>{line}</li>)}</ul></div>
            ))}
            <Link href="/careers" className="link">{t('back')}</Link>
          </div>
          <div className="box">
            {career.status === 'closed' ? <p>{t('closed')}</p> : <><h2>{t('apply')}</h2><ApplicationForm careerId={career.id} /></>}
          </div>
        </div>
      </section>
    </>
  )
}
