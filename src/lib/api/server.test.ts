import { afterEach, expect, it, vi } from 'vitest'
import { getServerCareers } from './server'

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
