'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { Field } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { getApi } from '@/lib/api'
import { newsletterSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { useSubmit } from '@/lib/useSubmit'

export function NewsletterForm() {
  const t = useTranslations('newsletter')
  const errorText = useErrorText()
  const { submit, status, error } = useSubmit((email: string) => getApi().newsletter.subscribe(email))
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(newsletterSchema), defaultValues: { email: '' } })
  return (
    <form onSubmit={handleSubmit(async ({ email }) => { if (await submit(email)) reset() })} noValidate className="form news">
      <div><p className="t">{t('title')}</p><p>{t('text')}</p></div>
      <Field label={t('email')} type="email" dir="ltr" autoComplete="email" required error={errorText.field(errors.email?.message)} {...register('email')} />
      {error && <Notice look="error">{errorText.api(error)}</Notice>}
      <button type="submit" disabled={status === 'sending'} className="btn">{t('submit')}</button>
      <div role="status">{status === 'sent' && <><p>{t('thanks')}</p><DemoNotice /></>}</div>
    </form>
  )
}
