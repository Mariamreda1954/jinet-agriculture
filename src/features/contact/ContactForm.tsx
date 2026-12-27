'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { Field } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { Select } from '@/components/ui/Select'
import { ApiError, getApi } from '@/lib/api'
import { generalEnquirySchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'

export function ContactForm({ subjects }: { subjects: string[] }) {
  const t = useTranslations('contact')
  const errorText = useErrorText()
  const [failure, setFailure] = useState<string>()
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(generalEnquirySchema),
    // The sentence above the button asks for consent; sending the form gives it.
    defaultValues: { type: 'general', consent: true, fullName: '', email: '', subject: subjects[0], message: '' },
  })

  const submit = handleSubmit(async (values) => {
    setFailure(undefined)
    setSent(false)
    try {
      await getApi().enquiries.submit(values)
      reset()
      setSent(true)
    } catch (cause) {
      setFailure(errorText.api(cause instanceof ApiError ? cause : new ApiError('server')))
    }
  })

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label={t('name')} autoComplete="name" required error={errorText.field(errors.fullName?.message)} {...register('fullName')} />
      <Field label={t('email')} type="email" dir="ltr" autoComplete="email" required error={errorText.field(errors.email?.message)} {...register('email')} />
      <Select label={t('subject')} options={subjects.map((name) => ({ value: name, label: name }))} error={errorText.field(errors.subject?.message)} {...register('subject')} />
      <Field label={t('message')} multiline rows={3} required error={errorText.field(errors.message?.message)} {...register('message')} />
      <p className="fine">{t('consent')}</p>
      {failure && <Notice look="error">{failure}</Notice>}
      <button type="submit" disabled={isSubmitting} className="btn s">{t('send')}</button>
      <div role="status">{sent && <><p>{t('thanks')}</p><DemoNotice /></>}</div>
    </form>
  )
}
