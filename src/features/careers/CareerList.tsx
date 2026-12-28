'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { Select } from '@/components/ui/Select'
import { Link } from '@/i18n/navigation'
import { getApi, type Career } from '@/lib/api'
import { careerText } from './careerText'
import { LoadState } from '@/components/ui/LoadState'
import { useFresh } from '@/lib/useFresh'

export function CareerList({ initial }: { initial: Career[] | null }) {
  const t = useTranslations('careers')
  const ui = useTranslations('ui')
  const locale = useLocale()
  const { data: careers, error, retry } = useFresh(initial, () => getApi().careers.list())
  const [section, setSection] = useState('')
  const [location, setLocation] = useState('')
  if (!careers) return <div className="after"><LoadState error={error} retry={retry} /></div>
  if (careers.length === 0) return <p className="after">{t('none')}</p>

  // Only places and sections that have an open job can be chosen.
  const options = (kind: 'section' | 'location') =>
    [...new Map(careers.map((career) => [career[kind].id, careerText(career, locale)[kind]]))].map(([value, label]) => ({ value, label }))
  const shown = careers.filter((career) => (!section || career.sectionId === section) && (!location || career.locationId === location))
  const reset = () => { setSection(''); setLocation('') }
  return (
    <>
      <div className="form pick" role="group" aria-label={ui('filters')}>
        <Select label={t('section')} name="section" placeholder={ui('all')} options={options('section')} value={section} onChange={(event) => setSection(event.target.value)} />
        <Select label={t('location')} name="location" placeholder={ui('all')} options={options('location')} value={location} onChange={(event) => setLocation(event.target.value)} />
        {(section || location) && <button type="button" className="btn g" onClick={reset}>{ui('reset')}</button>}
      </div>
      {shown.length === 0 && <p className="after" role="status">{t('noMatch')}</p>}
      <ul className="jobs" data-jobs>
        {shown.map((career) => {
          const text = careerText(career, locale)
          return (
            <li key={career.id}>
              <h3>{text.title}</h3>
              <p className="meta">{[text.section, text.location, t(career.type)].join(' · ')}</p>
              <Link href={`/careers/${career.id}`} className="btn s" aria-label={`${t('view')}: ${text.title}`}>{t('view')}</Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
