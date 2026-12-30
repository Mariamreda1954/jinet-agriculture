// @vitest-environment node
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { createLiveApi } from './live'
import { kinds } from './content'
import { interests, supplyCategories, type CareerInput } from './types'

const BASE = 'http://site.test/api'
const api = createLiveApi(BASE)
const seen: { call: string; request: Request; body: string }[] = []
const server = setupServer(
  http.all(`${BASE}/*`, async ({ request }) => {
    const url = new URL(request.url)
    seen.push({ call: `${request.method} ${url.pathname.slice(4)}${url.search}`, request, body: await request.text() })
    if (request.method === 'POST' && /logout|applications|enquiries|newsletter/.test(url.pathname)) return new HttpResponse(null, { status: 204 })
    return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 })
  }),
)
beforeAll(() => server.listen())
afterEach(() => { server.resetHandlers(); seen.length = 0 })
afterAll(() => server.close())

const career = {} as CareerInput
const name = { nameEn: 'a', nameAr: 'ب' }
const cv = new File(['cv text'], 'سيرة.pdf', { type: 'application/pdf' })
const application = { careerId: 'c1', fullName: 'Mona', email: 'mona@example.com', consent: true as const, cv }

it.each<[string, () => Promise<unknown>]>([
  ['POST /auth/login', () => api.auth.login('a@example.com', 'x')],
  ['POST /auth/logout', () => api.auth.logout()],
  ['GET /auth/me', () => api.auth.me()],
  ['GET /careers?page=1', () => api.careers.list()],
  ['GET /careers/c1', () => api.careers.get('c1')],
  ['GET /careers/a%2Fb', () => api.careers.get('a/b')],
  ['POST /applications', () => api.applications.submit(application)],
  ['POST /enquiries', () => api.enquiries.submit({ type: 'general', fullName: 'M', email: 'm@example.com', consent: true, subject: 's', message: 'm' })],
  ['POST /newsletter', () => api.newsletter.subscribe('a@example.com')],
  ['GET /admin/careers?page=2&search=soil+lab', () => api.admin.careers.list({ page: 2, search: 'soil lab' })],
  ['GET /admin/careers?page=1', () => api.admin.careers.list({ page: 1, search: '' })],
  ['GET /admin/careers/c1', () => api.admin.careers.get('c1')],
  ['POST /admin/careers', () => api.admin.careers.create(career)],
  ['PUT /admin/careers/c1', () => api.admin.careers.update('c1', career)],
  ['DELETE /admin/careers/c1', () => api.admin.careers.remove('c1')],
  ['DELETE /admin/applications/a1', () => api.admin.applications.remove('a1')],
  ['DELETE /admin/sections/s1', () => api.admin.sections.remove('s1')],
  ['DELETE /admin/locations/l1', () => api.admin.locations.remove('l1')],
  ['GET /admin/applications?page=1&careerId=general', () => api.admin.applications.list({ page: 1, careerId: 'general' })],
  ['GET /admin/applications/a1', () => api.admin.applications.get('a1')],
  ['GET /admin/applications/a1/cv', () => api.admin.applications.downloadCv('a1')],
  ['GET /admin/sections?page=1', () => api.admin.sections.list({ page: 1 })],
  ['POST /admin/sections', () => api.admin.sections.create(name)],
  ['PUT /admin/sections/s1', () => api.admin.sections.update('s1', name)],
  ['GET /admin/locations?page=1', () => api.admin.locations.list({ page: 1 })],
  ['POST /admin/locations', () => api.admin.locations.create(name)],
  ['PUT /admin/locations/l1', () => api.admin.locations.update('l1', name)],
  ...kinds.flatMap((kind): [string, () => Promise<unknown>][] => [
    [`GET /${kind}?page=1`, () => api.content[kind].list()],
    [`GET /${kind}/a-b`, () => api.content[kind].get('a-b')],
    [`GET /admin/${kind}?page=2&search=x`, () => api.admin.content[kind].list({ page: 2, search: 'x' })],
    [`GET /admin/${kind}/1`, () => api.admin.content[kind].get('1')],
    [`POST /admin/${kind}`, () => api.admin.content[kind].create({} as never)],
    [`PUT /admin/${kind}/1`, () => api.admin.content[kind].update('1', {} as never)],
    [`DELETE /admin/${kind}/1`, () => api.admin.content[kind].remove('1')],
  ]),
  ['PUT /admin/products/order', () => api.admin.reorder('products', ['2', '1'])],
  ['POST /admin/photos', () => api.admin.photos.upload(new Blob(['x']), { width: 1, height: 1 })],
])('calls %s', async (call, run) => {
  await run()
  expect(seen.map((s) => s.call)).toEqual([call])
  if (!call.startsWith('GET')) expect(seen[0]!.request.headers.get('x-requested-with')).toBe('jinet-web')
})

it('sends the new order and the photo file', async () => {
  await api.admin.reorder('services', ['b', 'a'])
  await api.admin.photos.upload(new Blob(['picture'], { type: 'image/jpeg' }), { width: 1, height: 1 })
  expect(JSON.parse(seen[0]!.body)).toEqual({ ids: ['b', 'a'] })
  expect(seen[1]!.body).toMatch(/name="photo"; filename="photo.jpg"[\s\S]*picture/)
})

it('sends an application as form data, with the file and without empty fields', async () => {
  await api.applications.submit({ ...application, careerId: null, position: 'Driver', phone: undefined })
  const { body } = seen[0]!
  expect(seen[0]!.request.headers.get('content-type')).toMatch(/^multipart\/form-data; boundary=/)
  expect(body).toContain('cv text')
  expect(body).toMatch(/name="position"\s+Driver/)
  expect(body).toMatch(/name="consent"\s+true/)
  expect(body).not.toMatch(/careerId|phone|undefined|null/)
})

const answer = (status: number, body?: object) => server.use(http.all(`${BASE}/*`, () => HttpResponse.json(body ?? {}, { status })))
it.each([
  [401, {}, 'unauthorized'], [404, {}, 'not_found'], [409, { code: 'career_closed' }, 'career_closed'], [409, { code: 'in_use' }, 'in_use'],
  [422, {}, 'validation'], [413, {}, 'validation'], [500, {}, 'server'], [403, {}, 'server'], [502, undefined, 'server'],
])('turns status %i into a known error', async (status, body, code) => {
  answer(status, body)
  await expect(api.careers.get('c1')).rejects.toMatchObject({ name: 'ApiError', code })
})
it('keeps the field errors of a refused form', async () => {
  answer(422, { code: 'validation', message: '', fields: { email: 'taken' } })
  await expect(api.newsletter.subscribe('x')).rejects.toMatchObject({ code: 'validation', fields: { email: 'taken' } })
})
it('survives an error page that is not JSON', async () => {
  server.use(http.all(`${BASE}/*`, () => new HttpResponse('<html>', { status: 503 })))
  await expect(api.careers.list()).rejects.toMatchObject({ code: 'server' })
})
it('reports a dropped connection', async () => {
  server.use(http.all(`${BASE}/*`, () => HttpResponse.error()))
  await expect(api.careers.list()).rejects.toMatchObject({ code: 'network' })
})
it('offers only choices that the contract allows', () => {
  expect(interests).toContain('investment')
  expect(supplyCategories).toContain('machinery')
})
