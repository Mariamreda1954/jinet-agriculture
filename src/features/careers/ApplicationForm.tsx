'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { Checkbox } from '@/components/ui/Checkbox'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { Field } from '@/components/ui/Field'
import { FileField } from '@/components/ui/FileField'
import { FormBody } from '@/components/ui/FormBody'
import { Notice } from '@/components/ui/Notice'
import { Link } from '@/i18n/navigation'
import { getApi, type ApplicationInput } from '@/lib/api'
import { applicationSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { useSubmit } from '@/lib/useSubmit'

/** Without a careerId it is a general application, which asks for a position. */
export function ApplicationForm({ careerId }: { careerId: string | null }) {
  const t = useTranslations('careers')
  const optional = useTranslations('ui')('optional')
  const errorText = useErrorText()
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: { careerId, position: '', fullName: '', email: '', phone: '', linkedinUrl: '', coverNote: '' },
  })
  const { submit, whenReady, forget, status, error } = useSubmit((input: ApplicationInput) => getApi().applications.submit(input), (fields) => {
    for (const name of ['position', 'fullName', 'email', 'phone', 'linkedinUrl', 'coverNote', 'consent'] as const) if (fields[name]) setError(name, { message: fields[name] })
    // Only the backend can look inside the file, for example at a photo renamed to .pdf.
    if (fields.cv) setError('cv', { message: 'errors.cvRefused' })
  })
  const field = (name: keyof typeof errors) => errorText.field(errors[name]?.message as string | undefined)

  // The form stays in place after sending: if it vanished, a second click would land on whatever moved up.
  return (
    <form onSubmit={whenReady(handleSubmit(async (values) => { if (await submit(values)) reset() }, forget))} noValidate className="form">
      <FormBody>
        {careerId === null && <Field label={t('position')} hint={t('positionHint')} required error={field('position')} {...register('position')} />}
        <Field label={t('fullName')} autoComplete="name" required error={field('fullName')} {...register('fullName')} />
        <Field label={t('email')} type="email" dir="ltr" autoComplete="email" required error={field('email')} {...register('email')} />
        <Field label={`${t('phone')} (${optional})`} type="tel" dir="ltr" autoComplete="tel" error={field('phone')} {...register('phone')} />
        <Field label={`${t('linkedin')} (${optional})`} dir="ltr" inputMode="url" error={field('linkedinUrl')} {...register('linkedinUrl')} />
        <Field label={`${t('coverNote')} (${optional})`} multiline rows={3} error={field('coverNote')} {...register('coverNote')} />
        <FileField label={t('cv')} hint={t('cvHint')} accept=".pdf,.doc,.docx" required error={field('cv')} {...register('cv')} />
        <Checkbox label={t('consent')} required error={field('consent')} {...register('consent')} />
        <p className="fine"><Link href="/privacy" className="link">{t('privacy')}</Link></p>
        {error && <Notice look="error">{errorText.api(error)}</Notice>}
        <button type="submit" disabled={status === 'sending'} className="btn s">{t('send')}</button>
        <div role="status">{status === 'sent' && <><p>{t('thanks')}</p><DemoNotice /></>}</div>
      </FormBody>
    </form>
  )
}
