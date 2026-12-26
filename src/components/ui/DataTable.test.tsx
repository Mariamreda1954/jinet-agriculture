import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/render'
import { DataTable } from './DataTable'
import { Pagination } from './Pagination'

const columns = [{ key: 'name', header: 'Name', cell: (row: { id: string; name: string }) => row.name }]
const table = { caption: 'People', columns, emptyText: 'Nobody yet', onRetry: () => {} }

it('says that it is loading', () => {
  renderWithIntl(<DataTable {...table} rows={[]} state="loading" />)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(screen.queryByText('Nobody yet')).not.toBeInTheDocument()
})

it('offers a retry after an error', async () => {
  const onRetry = vi.fn()
  renderWithIntl(<DataTable {...table} rows={[]} state="error" onRetry={onRetry} />)
  expect(screen.getByRole('alert')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(onRetry).toHaveBeenCalledOnce()
})

it('explains an empty result', () => {
  renderWithIntl(<DataTable {...table} rows={[]} state="ready" />)
  expect(screen.getByText('Nobody yet')).toBeInTheDocument()
})

it('shows rows under their headers', () => {
  renderWithIntl(<DataTable {...table} rows={[{ id: '1', name: 'Mona' }]} state="ready" />)
  expect(screen.getByRole('table', { name: 'People' })).toBeInTheDocument()
  expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument()
  expect(screen.getByRole('cell', { name: 'Mona' })).toBeInTheDocument()
})

it('pages only within the available range', async () => {
  const onChange = vi.fn()
  renderWithIntl(<Pagination page={3} pageSize={20} total={45} onChange={onChange} />)
  expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(onChange).toHaveBeenCalledWith(2)
})
