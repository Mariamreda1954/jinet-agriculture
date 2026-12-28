import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { ApiError, type Items } from '@/lib/api'
import { contentSeed } from '@/lib/api/contentSeed'
import { renderWithIntl } from '@/test/render'
import { ContentEditor } from './ContentEditor'
import { ContentTable } from './ContentTable'

const push = vi.hoisted(() => vi.fn())
const products = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }))
const reorder = vi.hoisted(() => vi.fn())
const upload = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()), useRouter: () => ({ push, replace: vi.fn() }), usePathname: () => '/admin/products', useSearchParams: () => new URLSearchParams(),
}))
vi.mock('@/lib/api', async (original) => ({
  ...(await original<typeof import('@/lib/api')>()), getApi: () => ({ admin: { content: { products }, reorder, photos: { upload } } }),
}))
vi.mock('@/lib/photos/prepare', async (original) => ({
  ...(await original<typeof import('@/lib/photos/prepare')>()), preparePhoto: async () => ({ blob: new Blob(), width: 1500, height: 900 }),
}))

let rows: Items['products'][]
const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)))
beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
  rows = contentSeed().products.slice(0, 3)
  products.list.mockImplementation(async () => {
    const items = [...rows]
    await new Promise((resolve) => setTimeout(resolve, 60))
    return { items, total: items.length, page: 1, pageSize: 20 }
  })
  products.get.mockImplementation(async (id: string) => rows.find((item) => item.id === id))
  products.update.mockImplementation(async (id: string, input: object) => { rows = rows.map((item) => (item.id === id ? { ...item, ...input } : item)) })
  products.remove.mockImplementation(async (id: string) => { rows = rows.filter((item) => item.id !== id) })
  reorder.mockImplementation(async (_: string, ids: string[]) => { rows = ids.map((id) => rows.find((item) => item.id === id)!) })
})

test('a second click on Save does not save twice', async () => {
  products.create.mockResolvedValue({})
  products.get.mockResolvedValue(rows[0])
  renderWithIntl(<ContentEditor kind="products" id="valencia-oranges" />, 'en')
  const save = await screen.findByRole('button', { name: 'Save product' })
  fireEvent.click(save)
  await waitFor(() => expect(push).toHaveBeenCalled())
  await wait(30)
  fireEvent.click(save)
  await wait(50)
  expect(products.update).toHaveBeenCalledTimes(1)
})

test('after a failed save, Save works again', async () => {
  products.update.mockRejectedValueOnce(new ApiError('network'))
  renderWithIntl(<ContentEditor kind="products" id="valencia-oranges" />, 'en')
  fireEvent.click(await screen.findByRole('button', { name: 'Save product' }))
  await screen.findByRole('alert')
  fireEvent.click(screen.getByRole('button', { name: 'Save product' }))
  await waitFor(() => expect(push).toHaveBeenCalled())
})

test('moving waits until the table shows the last move', async () => {
  const [a, b, c] = rows.map(({ id, title }) => ({ id, name: title.en }))
  renderWithIntl(<ContentTable kind="products" />, 'en')
  fireEvent.click(await screen.findByRole('button', { name: `Move ${b!.name} up` }))
  await waitFor(() => expect(reorder).toHaveBeenCalledTimes(1))
  fireEvent.click(screen.getByRole('button', { name: `Move ${c!.name} up` }))
  await wait(150)
  fireEvent.click(screen.getByRole('button', { name: `Move ${c!.name} up` }))
  await wait(150)
  expect(rows.map(({ id }) => id)).toEqual([b!.id, c!.id, a!.id])
})

test('the focus stays with the item after hiding it, after a failure, and moves on after deleting it', async () => {
  const [a, b] = rows.map(({ title }) => title.en)
  const user = userEvent.setup()
  renderWithIntl(<ContentTable kind="products" />, 'en')
  await user.click(await screen.findByRole('button', { name: `Hide ${a}` }))
  await waitFor(() => expect(screen.getByRole('button', { name: `Publish ${a}` })).toHaveFocus())

  products.update.mockRejectedValueOnce(new ApiError('network'))
  await user.click(screen.getByRole('button', { name: `Publish ${a}` }))
  await screen.findByRole('alert')
  await waitFor(() => expect(screen.getByRole('button', { name: `Publish ${a}` })).toHaveFocus())

  await user.click(screen.getByRole('button', { name: `Delete ${a}` }))
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(screen.getByRole('button', { name: `Delete ${b}` })).toHaveFocus())
})

test('a cancelled upload changes nothing', async () => {
  let finish: (photo: object) => void = () => {}
  upload.mockImplementation(() => new Promise((resolve) => { finish = resolve }))
  const user = userEvent.setup()
  renderWithIntl(<ContentEditor kind="products" id="valencia-oranges" />, 'en')
  const photos = await screen.findByRole('group', { name: 'More photos' })
  const count = () => photos.querySelectorAll('li').length
  await user.click(screen.getByRole('button', { name: 'Remove photo 1: ' + rows[0]!.photos[0]!.alt.en }))
  const before = count()
  await user.click(screen.getByRole('button', { name: 'Add photo' }))
  const picker = within(screen.getByRole('dialog'))
  await user.upload(picker.getByLabelText('Photo'), new File(['x'], 'a.jpg', { type: 'image/jpeg' }))
  await user.type(picker.getByLabelText('Description (English)'), 'Slow')
  await user.type(picker.getByLabelText('Description (Arabic)'), 'بطيء{Enter}{Enter}')
  await waitFor(() => expect(upload).toHaveBeenCalled())
  expect(upload).toHaveBeenCalledTimes(1)
  await user.click(screen.getByRole('button', { name: 'Close' }))
  await act(async () => { finish({ src: '/api/photos/slow', width: 1500, height: 900 }) })
  await wait(20)
  expect(count()).toBe(before)
})
