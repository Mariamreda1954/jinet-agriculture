import { beforeEach, describe, expect, it } from 'vitest'
import type { Items, NewsInput, ServiceInput } from './content'
import { toInput } from './contentValues'
import { createSampleApi, SAMPLE_LOGIN, STORE_KEY } from './sample'
import type { Api } from './types'

let api: Api
beforeEach(async () => {
  localStorage.clear()
  api = createSampleApi()
  await api.auth.login(SAMPLE_LOGIN.email, SAMPLE_LOGIN.password)
})
const slugs = (items: { slug: string }[]) => items.map(({ slug }) => slug)
const article = async (changes: Partial<NewsInput> = {}): Promise<NewsInput> => ({ ...toInput('news', (await api.content.news.list())[0]!), ...changes })
const service = async (changes: Partial<ServiceInput> = {}): Promise<ServiceInput> => ({ ...toInput('services', (await api.content.services.list())[0]!), ...changes })

describe('what visitors get', () => {
  it('leaves out drafts', async () => {
    expect(await api.content.projects.list()).toEqual([])
    await expect(api.content.projects.get('west-minya-reclamation')).rejects.toMatchObject({ code: 'not_found' })
    expect(await api.content.products.list()).toHaveLength(9)
    expect((await api.content.products.get('wheat')).title.en).toBe('Wheat')
  })
  it('names only the published services of a project', async () => {
    const [project] = (await api.admin.content.projects.list({ page: 1 })).items
    await api.admin.content.projects.update(project!.id, { ...toInput('projects', project!), state: 'published' })
    expect(slugs((await api.content.projects.list())[0]!.services)).toEqual(['land-reclamation', 'irrigation-development'])
    await api.admin.content.services.update('land-reclamation', await service({ state: 'draft' }))
    const shown = await api.content.projects.get('west-minya-reclamation')
    expect([slugs(shown.services), shown.serviceIds]).toEqual([['irrigation-development'], ['irrigation-development']])
    expect((await api.admin.content.projects.get(project!.id)).serviceIds).toEqual(['land-reclamation', 'irrigation-development'])
  })
})

describe('in the admin', () => {
  it('refuses everyone who is not signed in', async () => {
    await api.auth.logout()
    const { content, photos, reorder } = api.admin
    const calls = [() => content.news.list({ page: 1 }), () => content.news.get('x'), () => content.news.remove('x'), () => reorder('products', []), () => photos.upload(new Blob(), { width: 1, height: 1 })]
    for (const call of calls) await expect(call()).rejects.toMatchObject({ code: 'unauthorized' })
  })
  it('puts a new service last and news by date', async () => {
    await api.admin.content.services.create(await service({ title: { en: 'Seed Bank', ar: 'بنك البذور' } }))
    expect(slugs(await api.content.services.list()).at(-1)).toBe('seed-bank')
    await api.admin.content.news.create(await article({ title: { en: 'Old', ar: 'قديم' }, date: { value: '2020-01-01', verified: false } }))
    await api.admin.content.news.create(await article({ title: { en: 'New', ar: 'جديد' }, date: { value: '2026-12-28', verified: true } }))
    const found = slugs(await api.content.news.list())
    expect([found[0], found.at(-1)]).toEqual(['new', 'old'])
  })
  it('makes the address from the English title once', async () => {
    const add = async (en: string) => (await api.admin.content.news.create(await article({ title: { en, ar: 'عنوان' } }))).slug
    expect(await add('Café & Jinet’s “Big” day!')).toBe('cafe-jinets-big-day')
    expect(await add('Wheat')).toBe('wheat')
    expect(await add('WHEAT ')).toBe('wheat-2')
    expect(await add('Wheat')).toBe('wheat-3')
    expect(await add('!!!')).toBe('news')
    const { items } = await api.admin.content.news.list({ page: 1, search: 'big' })
    expect((await api.admin.content.news.update(items[0]!.id, await article({ title: { en: 'Renamed', ar: 'جديد' } }))).slug).toBe('cafe-jinets-big-day')
  })
  it('searches both languages', async () => {
    const found = async (search: string) => slugs((await api.admin.content.products.list({ page: 1, search })).items)
    expect([await found('WHEAT'), await found('قمح')]).toEqual([['wheat'], ['wheat']])
  })
  it('keeps a new order, and refuses one that is not complete', async () => {
    const ids = (await api.admin.content.products.list({ page: 1 })).items.map(({ id }) => id)
    await api.admin.reorder('products', ids.toReversed())
    expect(slugs(await api.content.products.list())[0]).toBe('wheat')
    for (const wrong of [ids.slice(1), [...ids.slice(1), ids[1]!], [...ids.slice(1), 'other']]) await expect(api.admin.reorder('products', wrong)).rejects.toMatchObject({ code: 'validation' })
  })
  it('removes a service from the projects that name it', async () => {
    await api.admin.content.services.remove('land-reclamation')
    await expect(api.content.services.get('land-reclamation')).rejects.toMatchObject({ code: 'not_found' })
    const { items } = await api.admin.content.projects.list({ page: 1 })
    expect(items.flatMap((item: Items['projects']) => item.serviceIds)).not.toContain('land-reclamation')
  })
  it('keeps an uploaded photo for the demo', async () => {
    const kept = new Map<string, Blob>()
    const own = createSampleApi(undefined, { put: async (id, blob) => { kept.set(id, blob) }, get: async (id) => kept.get(id) })
    const { src, width } = await own.admin.photos.upload(new Blob(['x']), { width: 1600, height: 900 })
    expect(src).toMatch(/^demo-photo:[\w-]+$/)
    expect([width, kept.size]).toEqual([1600, 1])
  })
})

describe('browser storage', () => {
  it('keeps demo careers saved before this content existed', async () => {
    await api.admin.sections.create({ nameEn: 'Labs', nameAr: 'المعامل' })
    const old = JSON.parse(localStorage.getItem(STORE_KEY)!)
    delete old.content
    localStorage.setItem(STORE_KEY, JSON.stringify(old))
    const later = createSampleApi()
    expect((await later.admin.sections.list({ page: 1 })).items.map(({ nameEn }) => nameEn)).toContain('Labs')
    expect(await later.content.news.list()).toHaveLength(4)
  })
  it('says so when the browser is full, and keeps what was saved before', async () => {
    const full = { getItem: (key: string) => localStorage.getItem(key), removeItem: () => {}, length: 2, setItem: () => { throw new DOMException('full', 'QuotaExceededError') } } as unknown as Storage
    await expect(createSampleApi(() => full).admin.content.news.create(await article())).rejects.toMatchObject({ code: 'storage' })
    expect(await api.content.news.list()).toHaveLength(4)
  })
})
