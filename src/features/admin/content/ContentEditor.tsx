'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useForm, type FieldValues, type Resolver } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { allPages, getApi, type AdminContent, type Inputs, type Items, type Kind } from '@/lib/api'
import { formSchemas } from '@/lib/api/contentSchemas'
import { emptyValues, toValues } from '@/lib/api/contentValues'
import { useErrorText } from '@/lib/useErrorText'
import { EditorForm } from '../EditorForm'
import { PageHead } from '../PageHead'
import { useAdminData } from '../useAdminData'
import { NewsFields, ProductFields, ProjectFields, ServiceFields } from './fields'
import { words } from './kinds'
import { Choice } from './parts'

type Loaded<K extends Kind> = { item?: Items[K]; services: Items['services'][] }

/** Without an id it adds an item; with one it changes that item. */
export function ContentEditor<K extends Kind>({ kind, id }: { kind: K; id?: string }) {
  const errorText = useErrorText()
  const { title, one } = words[kind]
  const { state, data, error, reload } = useAdminData<Loaded<K>>(`${kind}:${id ?? 'new'}`, async () => {
    const { content } = getApi().admin
    const [item, services] = await Promise.all([
      id === undefined ? undefined : (content[kind] as AdminContent<K>).get(id),
      kind === 'projects' ? allPages((page) => content.services.list({ page })) : [],
    ])
    return { item, services }
  })
  return (
    <>
      <Link href={`/admin/${kind}`} className="mb-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All {title.toLowerCase()}</Link>
      <PageHead title={`${id === undefined ? 'Add' : 'Edit'} ${one}`} />
      {state === 'loading' && <p role="status">Loading…</p>}
      {error && (
        <Notice look="error">
          <p>{errorText.api(error)}</p>
          {error.code !== 'not_found' && <Button look="outline" className="mt-3" onClick={reload}>Try again</Button>}
        </Notice>
      )}
      {state === 'ready' && data && <ContentForm kind={kind} {...data} />}
    </>
  )
}

function ContentForm<K extends Kind>({ kind, item, services }: { kind: K } & Loaded<K>) {
  const { one } = words[kind]
  const empty: FieldValues = emptyValues(kind)
  // The fields are chosen by kind while running, so their names cannot be checked here. contentSchemas.test.ts covers them.
  const form = useForm<FieldValues, unknown, Inputs[K]>({
    resolver: zodResolver(formSchemas[kind]) as unknown as Resolver<FieldValues, unknown, Inputs[K]>,
    defaultValues: item ? toValues(kind, item) : empty,
  })
  const content = getApi().admin.content[kind] as AdminContent<K>
  return (
    <EditorForm
      form={form} what={one} draftKey={`${kind}:${item?.id ?? 'new'}`} empty={empty} after={`/admin/${kind}?saved=1`}
      onSave={(input) => (item ? content.update(item.id, input) : content.create(input))}
      intro="Both languages are needed, also for a draft. In the longer boxes, write as many lines in Arabic as in English."
    >
      {item && <p>Its address on the website: <strong className="break-all">/{kind}/{item.slug}</strong></p>}
      {kind === 'news' && <NewsFields />}
      {kind === 'products' && <ProductFields />}
      {kind === 'services' && <ServiceFields />}
      {kind === 'projects' && <ProjectFields services={services} />}
      <Choice name="state" label="State" options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} hint="Visitors see only published items." />
    </EditorForm>
  )
}
