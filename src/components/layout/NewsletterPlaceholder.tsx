'use client'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'

/** Look only. Task 10 replaces it with the working form. */
export function NewsletterPlaceholder() {
  const t = useTranslations()
  const [sent, setSent] = useState(false)
  return (
    <form onSubmit={(event) => { event.preventDefault(); setSent(true) }} className="max-w-sm">
      <h2 className="text-heading text-lime">{t('newsletter.title')}</h2>
      <p className="mb-4 mt-1">{t('newsletter.text')}</p>
      <Field label={t('newsletter.email')} name="email" type="email" dir="ltr" autoComplete="email" />
      <Button type="submit" look="lime" className="mt-3">{t('newsletter.submit')}</Button>
      <p role="status" className="mt-3 text-sm">{sent && t('demo.notice')}</p>
    </form>
  )
}
