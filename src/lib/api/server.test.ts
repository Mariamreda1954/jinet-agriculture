import { afterEach, expect, it, vi } from 'vitest'
import { getServerCareers, getServerContent } from './server'

vi.mock('next/server', () => ({ connection: async () => {} }))

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

it('serves the open sample careers in sample mode', async () => {
  const careers = getServerCareers()
  expect((await careers.list()).map((c) => c.section.nameEn)).toContain('Agronomy')
  expect((await careers.get('senior-agronomist'))?.titleAr).toBe('مهندس زراعي أول')
  expect(await careers.get('nope')).toBeNull()
})

it('asks the backend directly in live mode', async () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_MODE', 'live')
  vi.stubEnv('BACKEND_URL', 'https://backend.test/v1/')
  const fetch = vi.fn(async (url: string) =>
    url.includes('/careers/gone') ? new Response('{}', { status: 404 })
    : Response.json({ items: [{ id: 'a' }], total: 1, page: 1, pageSize: 20 }))
  vi.stubGlobal('fetch', fetch)
  expect(await getServerCareers().list()).toEqual([{ id: 'a' }])
  expect(fetch.mock.calls[0]![0]).toBe('https://backend.test/v1/careers?page=1')
  expect(await getServerCareers().get('gone')).toBeNull()
})

it('serves the published sample content in sample mode', async () => {
  const content = getServerContent()
  expect(await content.list('projects')).toEqual([])
  expect((await content.get('products', 'wheat'))?.title.en).toBe('Wheat')
  expect(await content.get('products', 'nope')).toBeNull()
})

it('tells a missing item from a silent backend, and remembers answers', async () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_MODE', 'live')
  vi.stubEnv('BACKEND_URL', 'https://backend.test/v1')
  const fetch = vi.fn(async (url: string) => {
    if (url.includes('/news')) throw new Error('down')
    return url.includes('/products/gone') ? new Response('{}', { status: 404 }) : Response.json({ items: [{ id: 'a' }], total: 1, page: 1, pageSize: 20 })
  })
  vi.stubGlobal('fetch', fetch)
  const content = getServerContent()
  expect([await content.list('news'), await content.get('news', 'x'), await content.get('products', 'gone')]).toEqual([null, undefined, null])
  expect(await content.list('services')).toEqual([{ id: 'a' }])
  const before = fetch.mock.calls.length
  expect(await getServerContent().list('services')).toEqual([{ id: 'a' }])
  expect(fetch.mock.calls).toHaveLength(before)
  expect(fetch.mock.calls.map(([url]) => url)).toContain('https://backend.test/v1/products/gone')
})
