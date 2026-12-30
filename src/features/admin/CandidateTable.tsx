'use client'
import Link from 'next/link'
import { DataTable } from '@/components/ui/DataTable'
import { Notice } from '@/components/ui/Notice'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { allPages, GENERAL, getApi, type Application } from '@/lib/api'
import { formatMoment } from '@/lib/format'
import { appliedFor } from './appliedFor'
import { SearchBox, useListQuery } from './listQuery'
import { PageHead } from './PageHead'
import { useAdminData } from './useAdminData'
import { useDelete } from './useDelete'

export function CandidateTable() {
  const { get, page, setPage, filter } = useListQuery()
  const search = get('search')
  const careerId = get('careerId')
  const { admin } = getApi()
  const { state, data, reload } = useAdminData(JSON.stringify([page, search, careerId]), () => admin.applications.list({ page, search, careerId }))
  const careers = useAdminData('careers', () => allPages((next) => admin.careers.list({ page: next })))

  const rows = data?.items ?? []
  const deletion = useDelete<Application>({
    name: (row) => row.fullName, warning: 'The application and its CV are both deleted.',
    remove: (id) => admin.applications.remove(id), rows, page, setPage, reload,
  })

  return (
    <>
      <PageHead title="Candidates" />
      {deletion.notices}
      <div className="mb-6 grid items-end gap-6 md:grid-cols-2">
        <Select
          label="Career" name="careerId" placeholder="All" value={careerId}
          // Remounts once the choices arrive, so that a choice from the address is shown.
          key={careers.state}
          options={[{ value: GENERAL, label: 'General application' }, ...(careers.data ?? []).map(({ id, titleEn }) => ({ value: id, label: titleEn }))]}
          onChange={(event) => filter({ careerId: event.target.value })}
        />
        <SearchBox label="Search names and emails" value={search} onSearch={(words) => filter({ search: words })} />
      </div>
      {careers.state === 'error' && <Notice look="error" className="mb-6">The list of careers could not be loaded, so the filter is incomplete.</Notice>}
      {deletion.box(<DataTable
        caption="Candidates"
        columns={[
          { key: 'name', header: 'Name', cell: (row) => <Link href={`/admin/candidates/${encodeURIComponent(row.id)}`} dir="auto" className="font-semibold underline underline-offset-4">{row.fullName}</Link> },
          { key: 'career', header: 'Career', cell: (row) => <span dir="auto">{appliedFor(row)}</span> },
          { key: 'email', header: 'Email', cell: (row) => row.email },
          { key: 'phone', header: 'Phone', cell: (row) => row.phone ?? '–' },
          { key: 'applied', header: 'Applied', cell: (row) => <span className="whitespace-nowrap">{formatMoment(row.appliedAt)}</span> },
          { key: 'change', header: 'Change', cell: (row) => deletion.button(row) },
        ]}
        rows={rows}
        state={state}
        onRetry={reload}
        emptyText="No candidates found."
      />)}
      {data && <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
    </>
  )
}
