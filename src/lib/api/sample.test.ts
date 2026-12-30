import { beforeEach, describe, expect, it } from 'vitest'
import { createSampleApi, SAMPLE_LOGIN, STORE_KEY } from './sample'
import type { Api, CareerInput } from './types'

let api: Api
beforeEach(() => {
  localStorage.clear()
  api = createSampleApi()
})
const signIn = () => api.auth.login(SAMPLE_LOGIN.email, SAMPLE_LOGIN.password)
const application = {
  careerId: 'senior-agronomist', fullName: 'Mona Sample', email: 'mona@example.com', consent: true as const, cv: new File(['x'], 'mona.pdf'),
}
const asInput = ({ titleEn, titleAr, skillsEn, skillsAr, qualificationsEn, qualificationsAr, responsibilitiesEn, responsibilitiesAr, type, sectionId, locationId, status }: CareerInput): CareerInput =>
  ({ titleEn, titleAr, skillsEn, skillsAr, qualificationsEn, qualificationsAr, responsibilitiesEn, responsibilitiesAr, type, sectionId, locationId, status })

async function close(id: string) {
  await signIn()
  await api.admin.careers.update(id, { ...asInput(await api.admin.careers.get(id)), status: 'closed' })
}

describe('public careers', () => {
  it('lists open careers only, and still explains a closed one', async () => {
    expect(await api.careers.list()).toHaveLength(4)
    await close('senior-agronomist')
    expect((await api.careers.list()).map((c) => c.id)).not.toContain('senior-agronomist')
    expect((await api.careers.get('senior-agronomist')).status).toBe('closed')
  })
  it('reports an unknown career', async () => {
    await expect(api.careers.get('nope')).rejects.toMatchObject({ code: 'not_found' })
  })
  it('refuses an application to a closed career', async () => {
    await close('senior-agronomist')
    await expect(api.applications.submit(application)).rejects.toMatchObject({ code: 'career_closed' })
  })
})

describe('admin', () => {
  it('refuses everyone who is not signed in', async () => {
    const calls = [
      () => api.auth.me(), () => api.admin.careers.list({ page: 1 }), () => api.admin.careers.get('senior-agronomist'),
      () => api.admin.applications.list({ page: 1 }), () => api.admin.applications.downloadCv('a1'),
      () => api.admin.sections.create({ nameEn: 'a', nameAr: 'ب' }), () => api.admin.locations.list({ page: 1 }),
      () => api.admin.careers.remove('senior-agronomist'), () => api.admin.applications.remove('sample-1'), () => api.admin.sections.remove('agronomy'),
    ]
    for (const call of calls) await expect(call()).rejects.toMatchObject({ code: 'unauthorized' })
  })
  it('refuses wrong details and forgets the session on logout', async () => {
    await expect(api.auth.login(SAMPLE_LOGIN.email, 'wrong')).rejects.toMatchObject({ code: 'unauthorized' })
    await signIn()
    expect(await api.auth.me()).toEqual({ email: SAMPLE_LOGIN.email })
    await api.auth.logout()
    await expect(api.auth.me()).rejects.toMatchObject({ code: 'unauthorized' })
  })
  it('pages applications by 20', async () => {
    await signIn()
    const page = await api.admin.applications.list({ page: 3 })
    expect(page).toMatchObject({ total: 45, page: 3, pageSize: 20 })
    expect(page.items).toHaveLength(5)
  })
  it('puts a new application first, with the original file name', async () => {
    await api.applications.submit(application)
    await signIn()
    const { items, total } = await api.admin.applications.list({ page: 1 })
    expect(total).toBe(46)
    expect(items[0]).toMatchObject({ fullName: 'Mona Sample', cvFileName: 'mona.pdf', careerTitle: 'Senior Agronomist' })
  })
  it('finds applications by name, email and general application', async () => {
    await api.applications.submit({ ...application, careerId: null, position: 'Driver' })
    await signIn()
    const find = async (q: object) => (await api.admin.applications.list({ page: 1, ...q })).items.map((a) => a.fullName)
    expect(await find({ search: 'MONA@example' })).toEqual(['Mona Sample'])
    expect(await find({ search: 'mona sam' })).toEqual(['Mona Sample'])
    expect(await find({ careerId: 'general' })).toContain('Mona Sample')
    expect(await find({ careerId: 'irrigation-engineer' })).not.toContain('Mona Sample')
  })
  it('searches careers in both languages', async () => {
    await signIn()
    expect((await api.admin.careers.list({ page: 1, search: 'irrigation' })).items).toHaveLength(1)
    expect((await api.admin.careers.list({ page: 1, search: 'مهندس ري' })).items).toHaveLength(1)
  })
  it('renames a section everywhere it is used', async () => {
    await signIn()
    await api.admin.sections.update('agronomy', { nameEn: 'Crops', nameAr: 'المحاصيل' })
    expect((await api.careers.get('senior-agronomist')).section.nameEn).toBe('Crops')
  })
  it('deletes a career but keeps the people who applied', async () => {
    await signIn()
    const applied = () => api.admin.applications.list({ page: 1, careerId: 'senior-agronomist' })
    const before = await applied()
    expect(before.total).toBeGreaterThan(0)
    await api.admin.careers.remove('senior-agronomist')
    await expect(api.careers.get('senior-agronomist')).rejects.toMatchObject({ code: 'not_found' })
    expect(await applied()).toEqual(before)
    expect(before.items[0]!.careerTitle).toBe('Senior Agronomist')
  })
  it('deletes one candidate', async () => {
    await signIn()
    await api.admin.applications.remove('sample-1')
    await expect(api.admin.applications.get('sample-1')).rejects.toMatchObject({ code: 'not_found' })
    expect((await api.admin.applications.list({ page: 1 })).total).toBe(44)
  })
  it.each(['sections', 'locations'] as const)('deletes from the %s only what no career uses', async (kind) => {
    await signIn()
    const used = (await api.admin.careers.get('senior-agronomist'))[kind === 'sections' ? 'sectionId' : 'locationId']
    // A closed career counts too: it still shows the name.
    await close('senior-agronomist')
    await expect(api.admin[kind].remove(used)).rejects.toMatchObject({ code: 'in_use' })
    const { id } = await api.admin[kind].create({ nameEn: 'Unused', nameAr: 'غير مستخدم' })
    await api.admin[kind].remove(id)
    const left = (await api.admin[kind].list({ page: 1 })).items.map((item) => item.id)
    expect(left).toContain(used)
    expect(left).not.toContain(id)
  })
  it('keeps changes for the next visit', async () => {
    await signIn()
    await api.admin.locations.create({ nameEn: 'Fayoum', nameAr: 'الفيوم' })
    const { items } = await createSampleApi().admin.locations.list({ page: 1 })
    expect(items.map((l) => l.nameEn)).toContain('Fayoum')
  })
})

describe('browser storage problems', () => {
  it.each(['{not json', '{}', 'null', '{"careers":5}'])('falls back to the sample data when storage holds %s', async (value) => {
    localStorage.setItem(STORE_KEY, value)
    expect(await createSampleApi().careers.list()).toHaveLength(4)
  })
  it('works for the visit when storage is blocked', async () => {
    const blocked = createSampleApi(() => { throw new Error('blocked') })
    await blocked.auth.login(SAMPLE_LOGIN.email, SAMPLE_LOGIN.password)
    await blocked.applications.submit(application)
    expect((await blocked.admin.applications.list({ page: 1 })).total).toBe(46)
  })
})
