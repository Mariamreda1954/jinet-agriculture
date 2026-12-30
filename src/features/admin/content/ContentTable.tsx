'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Button, buttonClass } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Dialog } from '@/components/ui/Dialog'
import { Notice } from '@/components/ui/Notice'
import { Pagination } from '@/components/ui/Pagination'
import { Picture } from '@/components/ui/Picture'
import { newsCategories } from '@/content/news'
import { productCategories } from '@/content/products'
import { governorates } from '@/content/projects'
import { allPages, getApi, type AdminContent, type ApiError, type Items, type Kind, type Page } from '@/lib/api'
import { toInput } from '@/lib/api/contentValues'
import { formatDate } from '@/lib/format'
import { useErrorText } from '@/lib/useErrorText'
import { SearchBox, useListQuery } from '../listQuery'
import { PageHead } from '../PageHead'
import { useAdminData, useAdminError } from '../useAdminData'
import { words } from './kinds'
import { textButton } from './parts'

type AnyItem = Items[Kind]
/** The column that says most about each kind. */
const about: { [K in Kind]?: { header: string; cell: (item: Items[K]) => string } } = {
  projects: { header: 'Place', cell: (item) => governorates[item.governorate].en },
  products: { header: 'Category', cell: (item) => productCategories[item.category].en },
  news: { header: 'Category and date', cell: (item) => `${newsCategories[item.category].en}${item.date ? `, ${formatDate(item.date.value, 'en')}` : ''}` },
}

export function ContentTable<K extends Kind>({ kind }: { kind: K }) {
  const { title, one } = words[kind]
  const errorText = useErrorText()
  const onError = useAdminError()
  const { get, page, setPage, filter } = useListQuery()
  const search = get('search')
  const content = getApi().admin.content[kind] as AdminContent<K>
  // Items ordered by hand are all on one page, so that any of them can be moved anywhere.
  const byHand = kind !== 'news'
  const { state, data, reload } = useAdminData<Page<Items[K]>>(`${kind}:${byHand ? '' : page}:${search}`, async () => {
    if (!byHand) return content.list({ page, search })
    const items = await allPages((each) => content.list({ page: each, search }))
    return { items, total: items.length, page: 1, pageSize: Math.max(1, items.length) }
  })
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<ApiError | null>(null)
  const [done, setDone] = useState('')
  const [deleting, setDeleting] = useState<Items[K]>()
  const table = useRef<HTMLDivElement>(null)
  /** The buttons that may take the focus once the table is up to date, best first. */
  const focusNext = useRef<string[]>(null)
  const rows = data?.items ?? []
  // Also while the table is loading again: a move made from old rows would undo the one before it.
  const waiting = busy || state === 'loading'

  // A pressed button is switched off while it works, and its row may move or go, so the focus would be lost.
  useEffect(() => {
    if (waiting || !focusNext.current) return
    const buttons = focusNext.current.map((name) => table.current?.querySelector<HTMLElement>(`[data-focus="${CSS.escape(name)}"]:not(:disabled)`))
    focusNext.current = null
    ;(buttons.find(Boolean) ?? table.current)?.focus()
  }, [waiting])

  async function run(action: () => Promise<unknown>, message: string, focus: string[]) {
    focusNext.current = focus
    setBusy(true)
    setFailure(null)
    setDone('')
    try {
      await action()
      setDone(message)
    } catch (cause) {
      setFailure(onError(cause))
    }
    // Also after a failure: someone else may have changed the list.
    reload()
    setBusy(false)
  }
  const toggle = ({ id, title: name, state: shown }: Items[K]) => run(async () => {
    // Read it again first, so that an edit made elsewhere since is not undone.
    const item = await content.get(id)
    await content.update(id, { ...toInput(kind, item), state: shown === 'published' ? 'draft' : 'published' })
  }, `“${name.en}” is now ${shown === 'published' ? 'a draft. Visitors no longer see it' : 'published'}.`, [`state ${id}`])
  function remove({ id, title: name }: Items[K]) {
    const index = rows.findIndex((item) => item.id === id)
    const next = rows[index + 1] ?? rows[index - 1]
    return run(async () => {
      await content.remove(id)
      // The page went with its last article.
      if (!byHand && rows.length === 1 && page > 1) setPage(page - 1)
    }, `“${name.en}” is deleted.`, [`delete ${id}`, ...(next ? [`delete ${next.id}`] : [])])
  }
  function move(index: number, way: 'up' | 'down') {
    const ids = rows.map(({ id }) => id)
    const to = index + (way === 'up' ? -1 : 1)
    const { id, title: name } = rows[index]!
    ids.splice(index, 1)
    ids.splice(to, 0, id)
    if (kind !== 'news') void run(() => getApi().admin.reorder(kind, ids), `“${name.en}” is now ${to + 1} of ${ids.length}.`, [`${way} ${id}`, `up ${id}`, `down ${id}`])
  }

  const detail = about[kind] as { header: string; cell: (item: AnyItem) => string } | undefined
  const columns: Column<Items[K]>[] = [
    { key: 'photo', header: 'Photo', cell: ({ photo }) => <Picture photo={{ ...photo, alt: { en: '', ar: '' } }} sizes="96px" className="aspect-[4/3] w-20 object-cover" /> },
    { key: 'title', header: 'Title', cell: ({ title: name }) => (
      <>
        <span className="font-semibold">{name.en}</span>
        <span lang="ar" dir="rtl" className="mt-1 block w-fit">{name.ar}</span>
      </>
    ) },
    ...(detail ? [{ key: 'about', header: detail.header, cell: detail.cell }] : []),
    { key: 'state', header: 'State', cell: (item) => <span className={`px-2 py-1 text-sm font-semibold ${item.state === 'published' ? 'bg-lime text-green' : 'bg-greige text-black'}`}>{item.state === 'published' ? 'Published' : 'Draft'}</span> },
    ...(byHand ? [{ key: 'order', header: 'Order', cell: (item: Items[K]) => {
      const index = rows.indexOf(item)
      return (
        <span className="flex gap-2">
          {(['up', 'down'] as const).map((way) => (
            <button
              key={way} type="button" data-focus={`${way} ${item.id}`} aria-label={`Move ${item.title.en} ${way}`}
              disabled={waiting || Boolean(search) || index === (way === 'up' ? 0 : rows.length - 1)} onClick={() => move(index, way)}
              className="-my-2 size-11 border border-greige font-semibold disabled:opacity-40"
            >
              <span aria-hidden="true">{way === 'up' ? '↑' : '↓'}</span>
            </button>
          ))}
        </span>
      )
    } }] : []),
    { key: 'change', header: 'Change', cell: (item) => {
      const action = item.state === 'published' ? 'Hide' : 'Publish'
      return (
        <span className="flex gap-4">
          <Link href={`/admin/${kind}/${encodeURIComponent(item.id)}`} aria-label={`Edit ${item.title.en}`} className={`-my-2 inline-flex items-center ${textButton}`}>Edit</Link>
          <button type="button" disabled={waiting} data-focus={`state ${item.id}`} aria-label={`${action} ${item.title.en}`} onClick={() => toggle(item)} className={`-my-2 ${textButton}`}>{action}</button>
          <button type="button" disabled={waiting} data-focus={`delete ${item.id}`} aria-label={`Delete ${item.title.en}`} onClick={() => setDeleting(item)} className={`-my-2 text-burgundy ${textButton}`}>Delete</button>
        </span>
      )
    } },
  ]

  return (
    <>
      <PageHead title={title}><Link href={`/admin/${kind}/new`} className={buttonClass('green')}>Add {one}</Link></PageHead>
      {get('saved') && !done && <Notice look="success" className="mb-6">The {one} is saved. Visitors see it once it is published.</Notice>}
      {done && <Notice look="success" className="mb-6">{done}</Notice>}
      {failure && <Notice look="error" className="mb-6">{errorText.api(failure)}</Notice>}
      <div className="mb-6 max-w-lg"><SearchBox label="Search titles" value={search} onSearch={(text) => filter({ search: text })} /></div>
      {byHand && search && <p className="mb-4 text-brown">Clear the search to change the order.</p>}
      <div ref={table} tabIndex={-1} className="outline-none">
        {/* While an answer is on its way, the last one stays, so that the page does not jump. */}
        <DataTable caption={title} columns={columns} rows={rows} state={state === 'loading' && data ? 'ready' : state} onRetry={reload} emptyText={`No ${title.toLowerCase()} found.`} />
      </div>
      {!byHand && data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
      {deleting && (
        <Dialog title={`Delete “${deleting.title.en}”?`} onClose={() => setDeleting(undefined)}>
          <p className="mb-6">This cannot be undone. {kind === 'services' && 'It is also removed from the projects that name it. '}To take it off the website but keep it, hide it instead.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setDeleting(undefined)}>Keep it</Button>
            <Button look="outline" onClick={() => { void remove(deleting); setDeleting(undefined) }}>Delete</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
