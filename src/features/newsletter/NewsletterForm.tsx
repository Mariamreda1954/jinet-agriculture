'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { Field } from '@/components/ui/Field'
import { FormBody } from '@/components/ui/FormBody'
import { Notice } from '@/components/ui/Notice'
import { getApi } from '@/lib/api'
import { newsletterSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { useSubmit } from '@/lib/useSubmit'

export function NewsletterForm() {
  const t = useTranslations('newsletter')
  const errorText = useErrorText()
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({ resolver: zodResolver(newsletterSchema), defaultValues: { email: '' } })
  const { submit, whenReady, forget, status, error } = useSubmit((email: string) => getApi().newsletter.subscribe(email), (fields) => {
    if (fields.email) setError('email', { message: fields.email })
  })
  return (
    <form onSubmit={whenReady(handleSubmit(async ({ email }) => { if (await submit(email)) reset() }, forget))} noValidate className="form news">
      <FormBody>
        <div><p className="t">{t('title')}</p><p>{t('text')}</p></div>
        <Field label={t('email')} type="email" dir="ltr" autoComplete="email" required error={errorText.field(errors.email?.message)} {...register('email')} />
        {error && <Notice look="error">{errorText.api(error)}</Notice>}
        <button type="submit" disabled={status === 'sending'} className="btn">{t('submit')}</button>
        <div role="status">{status === 'sent' && <><p>{t('thanks')}</p><DemoNotice /></>}</div>
      </FormBody>
    </form>
  )
}
