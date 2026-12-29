'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { Field } from '@/components/ui/Field'
import { FormBody } from '@/components/ui/FormBody'
import { Notice } from '@/components/ui/Notice'
import { Select } from '@/components/ui/Select'
import { Link } from '@/i18n/navigation'
import { getApi, type EnquiryInput, type Items } from '@/lib/api'
import { generalEnquirySchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { useFresh } from '@/lib/useFresh'
import { useSubmit } from '@/lib/useSubmit'

export function ContactForm({ subjects }: { subjects: string[] }) {
  const t = useTranslations('contact')
  const errorText = useErrorText()
  const { register, handleSubmit, reset, resetField, getValues, setError, formState: { errors, dirtyFields } } = useForm({
    resolver: zodResolver(generalEnquirySchema),
    // The sentence above the button asks for consent; sending the form gives it.
    defaultValues: { type: 'general', consent: true, fullName: '', email: '', subject: subjects[0], message: '' },
  })
  // The product of a quote can arrive after the visitor began to type. Only the subject follows it, and only when they have not chosen one.
  const first = subjects[0]
  const chosen = dirtyFields.subject && subjects.includes(getValues('subject'))
  useEffect(() => {
    if (!chosen) resetField('subject', { defaultValue: first })
    // Only a new first subject counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first])

  const { submit, whenReady, forget, status, error } = useSubmit((input: EnquiryInput) => getApi().enquiries.submit(input), (fields) => {
    for (const name of ['fullName', 'email', 'subject', 'message'] as const) if (fields[name]) setError(name, { message: fields[name] })
  })

  return (
    <form onSubmit={whenReady(handleSubmit(async (values) => { if (await submit(values)) reset() }, forget))} noValidate className="form">
      <FormBody>
        <Field label={t('name')} autoComplete="name" required error={errorText.field(errors.fullName?.message)} {...register('fullName')} />
        <Field label={t('email')} type="email" dir="ltr" autoComplete="email" required error={errorText.field(errors.email?.message)} {...register('email')} />
        <Select label={t('subject')} options={subjects.map((name) => ({ value: name, label: name }))} error={errorText.field(errors.subject?.message)} {...register('subject')} />
        <Field label={t('message')} multiline rows={3} required error={errorText.field(errors.message?.message)} {...register('message')} />
        <p className="fine">{t.rich('consent', { link: (text) => <Link href="/privacy" className="link">{text}</Link> })}</p>
        {error && <Notice look="error">{errorText.api(error)}</Notice>}
        <button type="submit" disabled={status === 'sending'} className="btn s">{t('send')}</button>
        <div role="status">{status === 'sent' && <><p>{t('thanks')}</p><DemoNotice /></>}</div>
      </FormBody>
    </form>
  )
}

type ProductName = Pick<Items['products'], 'slug' | 'title'>

/** "Request a quote" links here with ?product=, which becomes the first subject. */
export function ContactFormForProduct({ subjects, products }: { subjects: string[]; products: ProductName[] | null }) {
  const t = useTranslations('contact')
  const slug = useSearchParams().get('product') ?? ''
  const locale = useLocale()
  const { data } = useFresh<ProductName[]>(products, () => getApi().content.products.list())
  const product = data?.find((item) => item.slug === slug)?.title[locale]
  return <ContactForm subjects={product ? [t('quote', { product }), ...subjects] : subjects} />
}
