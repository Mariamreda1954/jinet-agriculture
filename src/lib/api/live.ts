import type { AdminContent, Inputs, Items, Kind, PublicContent, UploadedPhoto } from './content'
import type { components, paths } from './contract'
import { allPages, ApiError, type Api, type ApiErrorCode, type Application, type Career, type NamesApi, type Page, type Section } from './types'

// These lines fail the type-check if our types and openapi/jinet.yaml drift apart.
type Schemas = components['schemas']
type Same<Ours, Theirs> = [Ours] extends [Theirs] ? ([Theirs] extends [Ours] ? true : never) : never
type Accepts<Theirs, Ours> = [Ours] extends [Theirs] ? true : never
const contractMatches: [
  Same<Career, Schemas['Career']>, Same<Application, Schemas['Application']>, Same<Section, Schemas['Name']>,
  Same<Page<Career>, Schemas['CareerPage']>, Same<Page<Application>, Schemas['ApplicationPage']>,
  Same<Parameters<Api['admin']['careers']['create']>[0], Schemas['CareerInput']>,
  Accepts<Schemas['Enquiry'], Parameters<Api['enquiries']['submit']>[0]>, Accepts<Parameters<Api['enquiries']['submit']>[0], Schemas['Enquiry']>,
] = [true, true, true, true, true, true, true, true]
const contentMatches: [
  Same<Items['news'], Schemas['News']>, Same<Items['products'], Schemas['Product']>, Same<Items['services'], Schemas['Service']>, Same<Items['projects'], Schemas['Project']>,
  Same<Inputs['news'], Schemas['NewsInput']>, Same<Inputs['products'], Schemas['ProductInput']>, Same<Inputs['services'], Schemas['ServiceInput']>, Same<Inputs['projects'], Schemas['ProjectInput']>,
  Same<Page<Items['news']>, Schemas['NewsPage']>, Same<UploadedPhoto, Schemas['UploadedPhoto']>,
] = [true, true, true, true, true, true, true, true, true, true]
void contractMatches
void contentMatches

/** Paths come from the contract, so a wrong address does not compile. */
type Path = keyof paths
type Call = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; /** Takes the place of {id} or {slug}. */ id?: string; query?: Record<string, string | number | undefined>; body?: unknown }

const codes: Record<number, ApiErrorCode> = { 401: 'unauthorized', 404: 'not_found', 409: 'career_closed', 413: 'validation', 422: 'validation' }

async function toError(response: Response) {
  const body = (await response.json().catch(() => null)) as { code?: string; fields?: Record<string, string> } | null
  if (response.status === 409 && body?.code === 'in_use') return new ApiError('in_use')
  return new ApiError(codes[response.status] ?? 'server', body?.fields ?? {})
}

export function createLiveApi(baseUrl = '/api'): Api {
  async function send(path: Path, { method = 'GET', id, query = {}, body }: Call = {}): Promise<Response> {
    const search = new URLSearchParams()
    for (const [name, value] of Object.entries(query)) if (value !== undefined && value !== '') search.set(name, String(value))
    const address = `${baseUrl}${path.replace(/\{(id|slug)\}/, encodeURIComponent(id ?? ''))}${search.size ? `?${search}` : ''}`
    const isForm = body instanceof FormData
    let response: Response
    try {
      response = await fetch(address, {
        method,
        credentials: 'same-origin',
        cache: 'no-store',
        // The proxy refuses changes without this header, which other sites cannot add.
        headers: { 'X-Requested-With': 'jinet-web', ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }) },
        body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError('network')
    }
    if (!response.ok) throw await toError(response)
    return response
  }
  const read = async <T>(path: Path, call?: Call) => (await send(path, call)).json() as Promise<T>
  const post = async (path: Path, body?: unknown) => { await send(path, { method: 'POST', body }) }

  const names = (list: '/admin/sections' | '/admin/locations'): NamesApi => ({
    list: ({ page }) => read(list, { query: { page } }),
    create: (body) => read(list, { method: 'POST', body }),
    update: (id, body) => read(`${list}/{id}`, { method: 'PUT', id, body }),
    remove: async (id) => { await send(`${list}/{id}`, { method: 'DELETE', id }) },
  })

  const visitors = <K extends Kind>(kind: K): PublicContent<K> => ({
    list: () => allPages((page) => read<Page<Items[K]>>(`/${kind}`, { query: { page } })),
    get: (slug) => read(`/${kind}/{slug}` as Path, { id: slug }),
  })
  const admin = <K extends Kind>(kind: K): AdminContent<K> => ({
    list: ({ page, search }) => read(`/admin/${kind}`, { query: { page, search } }),
    get: (id) => read(`/admin/${kind}/{id}` as Path, { id }),
    create: (body) => read(`/admin/${kind}`, { method: 'POST', body }),
    update: (id, body) => read(`/admin/${kind}/{id}` as Path, { method: 'PUT', id, body }),
    remove: async (id) => { await send(`/admin/${kind}/{id}` as Path, { method: 'DELETE', id }) },
  })

  return {
    content: { projects: visitors('projects'), services: visitors('services'), products: visitors('products'), news: visitors('news') },
    auth: {
      login: (email, password) => read('/auth/login', { method: 'POST', body: { email, password } }),
      logout: () => post('/auth/logout'),
      me: () => read('/auth/me'),
    },
    careers: {
      list: () => allPages((page) => read<Page<Career>>('/careers', { query: { page } })),
      get: (id) => read('/careers/{id}', { id }),
    },
    applications: {
      submit: ({ cv, ...fields }) => {
        const form = new FormData()
        for (const [name, value] of Object.entries(fields)) if (value !== undefined && value !== null) form.set(name, String(value))
        form.set('cv', cv, cv.name)
        return post('/applications', form)
      },
    },
    enquiries: { submit: (input) => post('/enquiries', input) },
    newsletter: { subscribe: (email) => post('/newsletter', { email }) },
    admin: {
      careers: {
        list: ({ page, search }) => read('/admin/careers', { query: { page, search } }),
        get: (id) => read('/admin/careers/{id}', { id }),
        create: (body) => read('/admin/careers', { method: 'POST', body }),
        update: (id, body) => read('/admin/careers/{id}', { method: 'PUT', id, body }),
        remove: async (id) => { await send('/admin/careers/{id}', { method: 'DELETE', id }) },
      },
      applications: {
        list: ({ page, search, careerId }) => read('/admin/applications', { query: { page, search, careerId } }),
        get: (id) => read('/admin/applications/{id}', { id }),
        downloadCv: async (id) => (await send('/admin/applications/{id}/cv', { id })).blob(),
        remove: async (id) => { await send('/admin/applications/{id}', { method: 'DELETE', id }) },
      },
      sections: names('/admin/sections'),
      locations: names('/admin/locations'),
      content: { projects: admin('projects'), services: admin('services'), products: admin('products'), news: admin('news') },
      reorder: async (kind, ids) => { await send(`/admin/${kind}/order`, { method: 'PUT', body: { ids } }) },
      photos: {
        upload: (photo) => {
          const form = new FormData()
          form.set('photo', photo, 'photo.jpg')
          return read('/admin/photos', { method: 'POST', body: form })
        },
      },
    },
  }
}
