// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { forward } from './proxy'

const settings = { backendUrl: 'https://secret-backend.test/v1', siteUrl: 'https://jinet.test' }
const backend = vi.fn<(url: string, init: RequestInit) => Promise<Response>>()
beforeEach(() => vi.stubGlobal('fetch', backend.mockReset().mockImplementation(async () => Response.json({ ok: true }))))
afterEach(() => vi.unstubAllGlobals())

const trusted = { origin: 'https://jinet.test', 'x-requested-with': 'jinet-web' }
const send = (path: string, init: RequestInit = {}) => forward(new Request(`https://jinet.test/api${path}`, init), settings)
const post = (path: string, headers: Record<string, string> = trusted, body: BodyInit = '{}') => send(path, { method: 'POST', headers, body })

it('forwards a known request with its query', async () => {
  expect(await (await send('/admin/careers?page=2&search=a%26b')).json()).toEqual({ ok: true })
  expect(backend.mock.calls[0]![0]).toBe('https://secret-backend.test/v1/admin/careers?page=2&search=a%26b')
})

it.each([
  ['another origin', { ...trusted, origin: 'https://evil.test' }],
  ['a lookalike origin', { ...trusted, origin: 'https://jinet.test.evil.test' }],
  ['no origin', { 'x-requested-with': 'jinet-web' }],
  ['no X-Requested-With', { origin: 'https://jinet.test' }],
  ['a wrong X-Requested-With', { ...trusted, 'x-requested-with': 'XMLHttpRequest' }],
])('refuses a change from %s', async (_, headers) => {
  expect((await post('/newsletter', headers as Record<string, string>)).status).toBe(403)
  expect(backend).not.toHaveBeenCalled()
})

it.each(['/users', '/careers/a/b', '/admin', '/careers/..%2Fadmin', '/careers/%2e%2e', '/careers/a%5Cb', '/admin/careers/', '//evil.test/careers', '/CAREERS'])(
  'does not forward %s', async (path) => {
    expect((await send(path)).status).toBe(404)
    expect(backend).not.toHaveBeenCalled()
  })
it.each(['projects', 'services', 'products', 'news'])('forwards everything the admin does with %s', async (kind) => {
  const calls: [string, string][] = [['GET', `/${kind}`], ['GET', `/${kind}/a-b`], ['GET', `/admin/${kind}`], ['POST', `/admin/${kind}`], ['GET', `/admin/${kind}/1`], ['PUT', `/admin/${kind}/1`], ['DELETE', `/admin/${kind}/1`]]
  for (const [method, path] of calls) expect((await send(path, { method, headers: trusted })).status, `${method} ${path}`).toBe(200)
  expect((await send(`/admin/${kind}/1`, { method: 'DELETE' })).status).toBe(403)
  expect((await send(`/${kind}/a-b`, { method: 'DELETE', headers: trusted })).status).toBe(404)
  expect((await send(`/admin/${kind}/order`, { method: 'PUT', headers: trusted })).status).toBe(200)
})

it('shows uploaded photos, and nothing else in their place', async () => {
  backend.mockImplementation(async () => new Response('jpg', { headers: { 'content-type': 'image/jpeg', 'set-cookie': 'a=b' } }))
  const photo = await send('/photos/p1')
  expect(new Headers(backend.mock.calls[0]![1].headers).get('accept')).toBe('image/*')
  expect([photo.status, photo.headers.get('content-type'), photo.headers.get('cache-control'), photo.headers.get('set-cookie')]).toEqual([200, 'image/jpeg', 'public, max-age=31536000, immutable', null])
  for (const type of ['text/html', 'image/svg+xml']) {
    backend.mockImplementation(async () => new Response('<script>', { headers: { 'content-type': type } }))
    expect((await send('/photos/p1')).status, type).toBe(502)
  }
  expect((await post('/admin/photos')).status).toBe(502)
})

it('does not forward an unexpected method', async () => {
  expect((await send('/admin/careers', { method: 'DELETE', headers: trusted })).status).toBe(404)
  expect(backend).not.toHaveBeenCalled()
})

it('passes cookies both ways and keeps them on this site', async () => {
  backend.mockResolvedValue(new Response(null, { status: 204, headers: [['set-cookie', 'jinet_session=1; HttpOnly; Domain=secret-backend.test; Path=/'], ['set-cookie', 'b=2']] }))
  const response = await post('/auth/logout', { ...trusted, cookie: 'jinet_session=1' })
  expect(new Headers(backend.mock.calls[0]![1].headers).get('cookie')).toBe('jinet_session=1')
  expect(response.headers.getSetCookie()).toEqual(['jinet_session=1; HttpOnly; Path=/', 'b=2'])
})

it('passes an upload through unchanged, and refuses one over 6 MB', async () => {
  const limit = 6 * 1024 * 1024
  const type = { ...trusted, 'content-type': 'multipart/form-data; boundary=x' }
  expect((await post('/applications', type, new Uint8Array(limit))).status).toBe(200)
  expect((backend.mock.calls[0]![1].body as ArrayBuffer).byteLength).toBe(limit)
  expect(new Headers(backend.mock.calls[0]![1].headers).get('content-type')).toBe(type['content-type'])
  expect((await post('/applications', type, new Uint8Array(limit + 1))).status).toBe(413)
  expect((await post('/applications', { ...type, 'content-length': String(limit + 1) }, 'x')).status).toBe(413)
  expect(backend).toHaveBeenCalledOnce()
})

it('never reveals the backend address', async () => {
  const leak = 'https://secret-backend.test/v1 failed at C:/files'
  const outcomes = [
    () => backend.mockRejectedValue(new Error(leak)),
    () => backend.mockResolvedValue(new Response(leak, { status: 500, headers: { server: leak, 'x-debug': leak } })),
    () => backend.mockResolvedValue(Response.json({ code: 'validation', message: leak, fields: { email: 'taken' } }, { status: 422 })),
    () => backend.mockResolvedValue(new Response(null, { status: 302, headers: { location: leak } })),
    () => backend.mockResolvedValue(new Response(leak, { status: 200, headers: { 'content-type': 'text/html' } })),
  ]
  const statuses = []
  for (const arrange of outcomes) {
    arrange()
    const response = await send('/careers')
    statuses.push(response.status)
    expect(JSON.stringify([...response.headers]) + (await response.text())).not.toContain('secret-backend')
  }
  expect(statuses).toEqual([502, 500, 422, 502, 502])
})

it('keeps the code and fields of a refused form', async () => {
  backend.mockResolvedValue(Response.json({ code: 'validation', message: 'x', fields: { email: 'taken', bad: 5 } }, { status: 422 }))
  expect(await (await post('/newsletter')).json()).toEqual({ code: 'validation', message: 'validation', fields: { email: 'taken' } })
})

it('always delivers a CV as a download that the browser will not open as a page', async () => {
  backend.mockResolvedValue(new Response('<script>', { headers: { 'content-type': 'text/html', 'content-disposition': 'inline' } }))
  const { headers } = await send('/admin/applications/a1/cv')
  expect(headers.get('content-type')).toBe('application/octet-stream')
  expect(headers.get('content-disposition')).toBe('attachment')
  expect(headers.get('x-content-type-options')).toBe('nosniff')
  expect(headers.get('cache-control')).toBe('no-store')
})

it('gives up on a silent backend after 30 seconds, but lets a slow CV finish', async () => {
  vi.useFakeTimers()
  try {
    let signal!: AbortSignal
    const headers = { 'content-type': 'application/pdf' }
    backend.mockImplementation(async (_, init) => { signal = init.signal!; return new Response('cv', { headers }) })
    expect((await send('/admin/applications/a1/cv')).status).toBe(200)
    await vi.advanceTimersByTimeAsync(120_000)
    expect(signal.aborted).toBe(false)

    backend.mockImplementation((_, init) => new Promise((__, reject) => init.signal!.addEventListener('abort', () => reject(new Error('late')))))
    const late = send('/admin/applications/a1/cv')
    await vi.advanceTimersByTimeAsync(30_000)
    expect((await late).status).toBe(502)
  } finally {
    vi.useRealTimers()
  }
})

it.each(['careers', 'applications', 'sections', 'locations'])('lets staff of this site delete from %s, and nobody else', async (list) => {
  expect((await send(`/admin/${list}/1`, { method: 'DELETE', headers: trusted })).status).toBe(200)
  expect((await send(`/admin/${list}/1`, { method: 'DELETE' })).status).toBe(403)
  expect((await send(`/${list}/1`, { method: 'DELETE', headers: trusted })).status).toBe(404)
})
