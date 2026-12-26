'use client'
import Link from 'next/link'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { Notice } from '@/components/ui/Notice'
import { Pagination } from '@/components/ui/Pagination'
import { getApi, type ApiError, type Career } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { useErrorText } from '@/lib/useErrorText'
import { careerTypes, toInput } from './careerValues'
import { SearchBox, useListQuery } from './listQuery'
import { PageHead } from './PageHead'
import { useAdminData, useAdminError } from './useAdminData'

export function CareerTable() {
  const errorText = useErrorText()
  const onError = useAdminError()
  const { get, page, setPage, filter } = useListQuery()
  const search = get('search')
  const { state, data, reload } = useAdminData(`${page}:${search}`, () => getApi().admin.careers.list({ page, search }))
  const [busy, setBusy] = useState('')
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function toggle({ id }: Career) {
    setBusy(id)
    setFailure(null)
    try {
      const { careers } = getApi().admin
      // Read it again first, so that an edit made elsewhere since is not undone.
      const career = await careers.get(id)
      await careers.update(id, { ...toInput(career), status: career.status === 'open' ? 'closed' : 'open' })
      reload()
    } catch (cause) {
      setFailure(onError(cause))
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <PageHead title="Careers"><Link href="/admin/careers/new" className={buttonClass('green')}>Add career</Link></PageHead>
      {get('saved') && <Notice look="success" className="mb-6">The career is saved.</Notice>}
      {failure && <Notice look="error" className="mb-6">{errorText.api(failure)}</Notice>}
      <div className="mb-6 max-w-lg"><SearchBox label="Search titles" value={search} onSearch={(words) => filter({ search: words })} /></div>
      <DataTable
        caption="Careers"
        columns={[
          { key: 'title', header: 'Title', cell: (row) => (
            <>
              <Link href={`/admin/careers/${encodeURIComponent(row.id)}`} className="font-semibold underline underline-offset-4">{row.titleEn}</Link>
              <span lang="ar" dir="rtl" className="mt-1 block w-fit">{row.titleAr}</span>
            </>
          ) },
          { key: 'section', header: 'Section', cell: (row) => row.section.nameEn },
          { key: 'location', header: 'Location', cell: (row) => row.location.nameEn },
          { key: 'type', header: 'Type', cell: (row) => careerTypes[row.type] },
          { key: 'status', header: 'Status', cell: (row) => <span className={`px-2 py-1 text-sm font-semibold ${row.status === 'open' ? 'bg-lime text-green' : 'bg-greige text-black'}`}>{row.status === 'open' ? 'Open' : 'Closed'}</span> },
          { key: 'created', header: 'Created', cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt, 'en')}</span> },
          { key: 'change', header: 'Change', cell: (row) => {
            const action = row.status === 'open' ? 'Close' : 'Reopen'
            return <button type="button" disabled={busy === row.id} aria-label={`${action} ${row.titleEn}`} onClick={() => toggle(row)} className="-my-2 min-h-11 font-semibold underline underline-offset-4 disabled:opacity-60">{action}</button>
          } },
        ]}
        rows={data?.items ?? []}
        state={state}
        onRetry={reload}
        emptyText="No careers found."
      />
      {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
    </>
  )
}
