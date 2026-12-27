'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { Select } from '@/components/ui/Select'
import { allPages, ApiError, getApi, type Career, type CareerInput, type Section } from '@/lib/api'
import { careerFormSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { careerTypes, emptyCareer, toValues, type CareerValues } from './careerValues'
import { PageHead } from './PageHead'
import { useAdminData, useAdminError } from './useAdminData'
import { useDraft } from './useDraft'
import { useLeaveGuard } from './useLeaveGuard'

type Choices = { career?: Career; sections: Section[]; locations: Section[] }

/** Without an id it adds a career; with one it changes that career. */
export function CareerEditor({ id }: { id?: string }) {
  const errorText = useErrorText()
  const { state, data, error, reload } = useAdminData<Choices>(id ?? 'new', async () => {
    const { careers, sections, locations } = getApi().admin
    const [career, allSections, allLocations] = await Promise.all([
      id === undefined ? undefined : careers.get(id),
      allPages((page) => sections.list({ page })),
      allPages((page) => locations.list({ page })),
    ])
    return { career, sections: allSections, locations: allLocations }
  })
  return (
    <>
      <Link href="/admin/careers" className="mb-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All careers</Link>
      <PageHead title={id === undefined ? 'Add career' : 'Edit career'} />
      {state === 'loading' && <p role="status">Loading…</p>}
      {error && (
        <Notice look="error">
          <p>{errorText.api(error)}</p>
          {error.code !== 'not_found' && <Button look="outline" className="mt-3" onClick={reload}>Try again</Button>}
        </Notice>
      )}
      {state === 'ready' && data && <CareerForm {...data} />}
    </>
  )
}

const pairs = [
  ['title', 'Title'], ['responsibilities', 'Responsibilities'], ['skills', 'Skills'], ['qualifications', 'Qualifications'],
] as const
const languages = [
  { suffix: 'En', label: 'English', lang: 'en', dir: 'ltr' },
  { suffix: 'Ar', label: 'Arabic', lang: 'ar', dir: 'rtl' },
] as const
const options = (items: Section[]) => items.map(({ id, nameEn }) => ({ value: id, label: nameEn }))

function CareerForm({ career, sections, locations }: Choices) {
  const router = useRouter()
  const errorText = useErrorText()
  const onError = useAdminError()
  const { saved, save, clear } = useDraft<CareerValues>(`career:${career?.id ?? 'new'}`)
  const [failure, setFailure] = useState<ApiError | null>(null)
  const { register, handleSubmit, setError, getValues, reset, subscribe, formState: { errors, isSubmitting, isDirty } } =
    useForm<CareerValues, unknown, CareerInput>({
      resolver: zodResolver(careerFormSchema), defaultValues: career ? toValues(career) : emptyCareer,
    })
  const { target, stay } = useLeaveGuard(isDirty)

  // Kept while typing, so the browser's Back button loses nothing.
  useEffect(() => {
    if (!isDirty || saved) return
    save(getValues())
    return subscribe({ formState: { values: true }, callback: ({ values }) => save(values) })
  }, [isDirty, saved, save, getValues, subscribe])

  const submit = handleSubmit(async (input) => {
    setFailure(null)
    try {
      const { careers } = getApi().admin
      if (career) await careers.update(career.id, input)
      else await careers.create(input)
      clear()
      router.push('/admin/careers?saved=1')
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'unauthorized') save(getValues())
      const error = onError(cause)
      setFailure(error)
      for (const [path, message] of Object.entries(error?.fields ?? {})) {
        // The backend may name one line of a list, such as skillsEn.0.
        const name = path.split('.')[0]!
        if (name in emptyCareer) setError(name as keyof CareerValues, { message })
      }
    }
  })
  const message = (name: keyof CareerValues) => errorText.field(errors[name]?.message)

  return (
    <>
      {saved && (
        <Notice className="mb-8">
          <p className="mb-3">You have a draft that was not saved. Use it or discard it to continue.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => { reset({ ...emptyCareer, ...saved }, { keepDefaultValues: true }); clear() }}>Use the draft</Button>
            <Button look="outline" onClick={clear}>Discard it</Button>
          </div>
        </Notice>
      )}
      {/* Waits for that choice: otherwise new typing would either replace the older draft or be lost. */}
      <form onSubmit={submit} noValidate>
       <fieldset disabled={saved !== null} className="space-y-6">
        {failure && <Notice look="error">{errorText.api(failure)}</Notice>}
        <p className="text-brown">Both languages are needed. In the longer boxes, write one item per line.</p>
        {pairs.map(([key, label]) => (
          <div key={key} className="grid gap-6 md:grid-cols-2">
            {languages.map(({ suffix, label: language, lang, dir }) => {
              const name = `${key}${suffix}` as const
              const shared = { label: `${label} (${language})`, lang, dir, required: true, error: message(name), ...register(name) }
              return key === 'title' ? <Field key={name} {...shared} /> : <Field key={name} multiline {...shared} />
            })}
          </div>
        ))}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Select label="Section" required placeholder="Choose…" options={options(sections)} error={message('sectionId')} {...register('sectionId')} />
            {sections.length === 0 && <Link href="/admin/sections" className="mt-2 inline-block font-semibold underline underline-offset-4">Add a section first</Link>}
          </div>
          <div>
            <Select label="Location" required placeholder="Choose…" options={options(locations)} error={message('locationId')} {...register('locationId')} />
            {locations.length === 0 && <Link href="/admin/locations" className="mt-2 inline-block font-semibold underline underline-offset-4">Add a location first</Link>}
          </div>
          <Select label="Type" required options={Object.entries(careerTypes).map(([value, label]) => ({ value, label }))} error={message('type')} {...register('type')} />
          <Select label="Status" required options={[{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }]} error={message('status')} {...register('status')} />
        </div>
        <Button type="submit" disabled={isSubmitting}>Save career</Button>
       </fieldset>
      </form>
      {target && (
        <Dialog title="Leave without saving?" onClose={stay}>
          <p className="mb-6">Your changes to this career will be lost.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={stay}>Keep editing</Button>
            <Button look="outline" onClick={() => { clear(); router.push(target) }}>Leave</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
