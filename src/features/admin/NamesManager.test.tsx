import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { ApiError, type NamesApi, type Section } from '@/lib/api'
import { renderWithIntl } from '@/test/render'
import { NamesManager } from './NamesManager'

const replace = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()), useRouter: () => ({ replace }), usePathname: () => '/admin/sections',
}))
beforeEach(() => replace.mockClear())

/** A small list in memory. `fail` makes saving fail, as a broken connection would. */
function setup(fail?: ApiError) {
  const rows: Section[] = [{ id: 'a', nameEn: 'Agronomy', nameAr: 'الزراعة' }]
  const resource: NamesApi = {
    list: async ({ page }) => ({ items: [...rows], total: rows.length, page, pageSize: 20 }),
    create: async (input) => { if (fail) throw fail; const row = { ...input, id: 'b' }; rows.push(row); return row },
    update: async (_, input) => { if (fail) throw fail; return Object.assign(rows[0]!, input) },
    remove: async () => { if (fail) throw fail; rows.pop() },
  }
  renderWithIntl(<NamesManager title="Sections" singular="section" resource={resource} />, 'en')
  return userEvent.setup()
}
const fill = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: 'Add section' }))
  await user.type(screen.getByLabelText('English name'), 'Finance')
  await user.type(screen.getByLabelText('Arabic name'), 'المالية')
  await user.click(screen.getByRole('button', { name: 'Save' }))
}

test('a new name joins the table and the pop-up closes', async () => {
  const user = setup()
  await fill(user)
  expect(await screen.findByRole('cell', { name: 'Finance' })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('a failed save keeps the pop-up open with what was typed', async () => {
  const user = setup(new ApiError('network'))
  await fill(user)
  const dialog = await screen.findByRole('dialog')
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('We could not reach the server')
  expect(within(dialog).getByLabelText('English name')).toHaveValue('Finance')
  expect(within(dialog).getByRole('button', { name: 'Save' })).toBeEnabled()
})

test('a reason from the server is shown beside its field', async () => {
  const user = setup(new ApiError('validation', { nameEn: 'errors.tooLong' }))
  await fill(user)
  await waitFor(() => expect(screen.getByLabelText('English name')).toHaveAccessibleDescription('This is too long.'))
})

test('an ended session leads to login', async () => {
  const user = setup(new ApiError('unauthorized'))
  await fill(user)
  await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringMatching(/^\/admin\/login\?next=/)))
})

test('deleting asks first, then the name is gone and the list keeps the focus', async () => {
  const user = setup()
  await user.click(await screen.findByRole('button', { name: 'Delete Agronomy' }))
  await user.click(within(screen.getByRole('dialog', { name: 'Delete “Agronomy”?' })).getByRole('button', { name: 'Keep it' }))
  expect(screen.getByRole('cell', { name: 'Agronomy' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Delete Agronomy' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText('“Agronomy” is deleted.')).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('cell', { name: 'Agronomy' })).toBeNull())
  expect(document.body).not.toHaveFocus()
})

test('a name that is in use stays, and the page says why', async () => {
  const user = setup(new ApiError('in_use'))
  await user.click(await screen.findByRole('button', { name: 'Delete Agronomy' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('A career still uses this, so it was not deleted.')
  expect(await screen.findByRole('cell', { name: 'Agronomy' })).toBeInTheDocument()
})
