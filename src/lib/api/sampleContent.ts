import { makeSlug, type AdminContent, type Inputs, type Items, type Kind, type OrderedKind, type PublicContent } from './content'
import type { StoredContent } from './contentSeed'
import { ApiError, type Page } from './types'

type Store = { content: StoredContent }
type Tools<S extends Store> = {
  load: () => S
  save: (store: S) => void
  requireLogin: () => unknown
  newId: () => string
  paged: <T>(items: T[], page: number) => Page<T>
  matches: (search: string | undefined, ...texts: string[]) => boolean
}
type Stored<K extends Kind> = StoredContent[K][number]

/** Projects, services, products and news of the demo. */
export function createSampleContent<S extends Store>({ load, save, requireLogin, newId, paged, matches }: Tools<S>) {
  function find<K extends Kind>(content: StoredContent, kind: K, wanted: (item: Stored<K>) => boolean): Stored<K> {
    const item = (content[kind] as Stored<K>[]).find(wanted)
    if (!item) throw new ApiError('not_found')
    return item
  }
  /** forVisitors: a project then names published services only. */
  function complete<K extends Kind>(content: StoredContent, kind: K, item: Stored<K>, forVisitors: boolean): Items[K] {
    if (kind !== 'projects') return item as Items[K]
    const project = item as Stored<'projects'>
    const named = project.serviceIds.flatMap((id) => content.services.find((service) => service.id === id && (!forVisitors || service.state === 'published')) ?? [])
    return { ...project, serviceIds: named.map(({ id }) => id), services: named.map(({ slug, title }) => ({ slug, title })) } as Items[K]
  }
  function sorted<K extends Kind>(content: StoredContent, kind: K): Stored<K>[] {
    if (kind !== 'news') return content[kind] as Stored<K>[]
    return content.news.toSorted((a, b) => b.date.value.localeCompare(a.date.value)) as unknown as Stored<K>[]
  }

  const visitors = <K extends Kind>(kind: K): PublicContent<K> => ({
    async list() {
      const { content } = load()
      return sorted(content, kind).filter(({ state }) => state === 'published').map((item) => complete(content, kind, item, true))
    },
    async get(slug) {
      const { content } = load()
      return complete(content, kind, find(content, kind, (item) => item.slug === slug && item.state === 'published'), true)
    },
  })

  const admin = <K extends Kind>(kind: K): AdminContent<K> => ({
    async list({ page, search }) {
      requireLogin()
      const { content } = load()
      return paged(sorted(content, kind).filter(({ title }) => matches(search, title.en, title.ar)).map((item) => complete(content, kind, item, false)), page)
    },
    async get(id) {
      requireLogin()
      const { content } = load()
      return complete(content, kind, find(content, kind, (item) => item.id === id), false)
    },
    async create(input: Inputs[K]) {
      requireLogin()
      const store = load()
      const list = store.content[kind] as Stored<K>[]
      const item = { ...input, id: newId(), slug: makeSlug(input.title.en, list.map(({ slug }) => slug), kind) } as unknown as Stored<K>
      list.push(item)
      save(store)
      return complete(store.content, kind, item, false)
    },
    async update(id, input) {
      requireLogin()
      const store = load()
      const list = store.content[kind] as Stored<K>[]
      const old = find(store.content, kind, (item) => item.id === id)
      // Replaced, not merged: an optional part that was emptied must go.
      const item = { ...input, id: old.id, slug: old.slug } as unknown as Stored<K>
      list[list.indexOf(old)] = item
      save(store)
      return complete(store.content, kind, item, false)
    },
    async remove(id) {
      requireLogin()
      const store = load()
      const { content } = store
      const list = content[kind] as Stored<K>[]
      list.splice(list.indexOf(find(content, kind, (item) => item.id === id)), 1)
      if (kind === 'services') for (const project of content.projects) project.serviceIds = project.serviceIds.filter((serviceId) => serviceId !== id)
      save(store)
    },
  })

  return {
    visitors: { projects: visitors('projects'), services: visitors('services'), products: visitors('products'), news: visitors('news') },
    admin: { projects: admin('projects'), services: admin('services'), products: admin('products'), news: admin('news') },
    async reorder(kind: OrderedKind, ids: string[]) {
      requireLogin()
      const store = load()
      const list = store.content[kind] as Stored<OrderedKind>[]
      const complete = ids.length === list.length && new Set(ids).size === ids.length && list.every(({ id }) => ids.includes(id))
      if (!complete) throw new ApiError('validation')
      list.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
      save(store)
    },
  }
}
