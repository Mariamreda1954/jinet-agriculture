'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { Pagination } from '@/components/ui/Pagination'
import type { ApiError, NameInput, NamesApi, Section } from '@/lib/api'
import { nameSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'
import { PageHead } from './PageHead'
import { useAdminData, useAdminError } from './useAdminData'

type Props = { title: string; singular: string; resource: NamesApi }

/** Lists, adds and renames sections or locations. There is no delete: careers may still use the name. */
export function NamesManager({ title, singular, resource }: Props) {
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<Section | 'new'>()
  const [saved, setSaved] = useState('')
  const { state, data, reload } = useAdminData(`${singular}:${page}`, () => resource.list({ page }))

  const open = (item: Section | 'new') => { setSaved(''); setEditing(item) }
  async function save(input: NameInput) {
    if (editing === 'new') await resource.create(input)
    else if (editing) await resource.update(editing.id, input)
    setEditing(undefined)
    setSaved(`“${input.nameEn}” is saved.`)
    reload()
  }

  return (
    <>
      <PageHead title={title}><Button onClick={() => open('new')}>Add {singular}</Button></PageHead>
      {saved && <Notice look="success" className="mb-6">{saved}</Notice>}
      <DataTable
        caption={title}
        columns={[
          { key: 'en', header: 'English name', cell: (row) => row.nameEn },
          { key: 'ar', header: 'Arabic name', cell: (row) => <span lang="ar" dir="rtl">{row.nameAr}</span> },
          { key: 'edit', header: 'Change', cell: (row) => <button type="button" aria-label={`Edit ${row.nameEn}`} onClick={() => open(row)} className="-my-2 min-h-11 font-semibold underline underline-offset-4">Edit</button> },
        ]}
        rows={data?.items ?? []}
        state={state}
        onRetry={reload}
        emptyText={`There are no ${title.toLowerCase()} yet.`}
      />
      {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
      {editing && (
        <Dialog title={editing === 'new' ? `Add ${singular}` : `Edit ${singular}`} onClose={() => setEditing(undefined)}>
          <NameForm start={editing === 'new' ? undefined : editing} onSave={save} />
        </Dialog>
      )}
    </>
  )
}

function NameForm({ start, onSave }: { start?: Section; onSave: (input: NameInput) => Promise<void> }) {
  const errorText = useErrorText()
  const onError = useAdminError()
  const [failure, setFailure] = useState<ApiError | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(nameSchema),
    defaultValues: { nameEn: start?.nameEn ?? '', nameAr: start?.nameAr ?? '' },
  })
  const submit = handleSubmit(async (input) => {
    setFailure(null)
    try {
      await onSave(input)
    } catch (cause) {
      const error = onError(cause)
      setFailure(error)
      for (const name of ['nameEn', 'nameAr'] as const) {
        if (error?.fields[name]) setError(name, { message: error.fields[name] })
      }
    }
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {failure && <Notice look="error">{errorText.api(failure)}</Notice>}
      <Field label="English name" required error={errorText.field(errors.nameEn?.message)} {...register('nameEn')} />
      <Field label="Arabic name" lang="ar" dir="rtl" required error={errorText.field(errors.nameAr?.message)} {...register('nameAr')} />
      <Button type="submit" disabled={isSubmitting}>Save</Button>
    </form>
  )
}
