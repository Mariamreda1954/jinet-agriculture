import { useLocale, useTranslations } from 'next-intl'
import { legal } from '@/content/legal'
import { formatDate } from '@/lib/format'
import { PageHeader } from './PageHeader'

export function LegalText({ name }: { name: keyof typeof legal }) {
  const t = useTranslations('legal')
  const locale = useLocale()
  const { title, body, updated } = legal[name]
  return (
    <>
      <PageHeader title={title[locale]} lead={t('updated', { date: formatDate(updated, locale) })} />
      <section className="sec"><div className="w">{body[locale].map((text) => <p key={text}>{text}</p>)}</div></section>
    </>
  )
}
