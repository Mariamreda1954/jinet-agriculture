import { DEMO_PHOTO, kinds } from './content'
import { contentSeed } from './contentSeed'
import { createSampleContent } from './sampleContent'
import { createSeed, type Store } from './seed'
import { ApiError, GENERAL, type Api, type Career, type NameInput, type NamesApi, type Page, type Section } from './types'

export const STORE_KEY = 'jinet-sample'
const SESSION_KEY = 'jinet-sample-session'
const PAGE_SIZE = 20

/** For demonstration only. It protects nothing. */
export const SAMPLE_LOGIN = { email: 'admin@jinet.test', password: 'jinet-demo' }

const isStore = (value: unknown): value is Store =>
  typeof value === 'object' && value !== null &&
  (['careers', 'sections', 'locations', 'applications'] as const).every((key) => Array.isArray((value as Store)[key]))

const hasContent = ({ content }: Partial<Store>) => typeof content === 'object' && content !== null && kinds.every((kind) => Array.isArray(content[kind]))

/** Where the demo keeps photo files, which are too big for the storage used for text. */
export type PhotoStore = { put(id: string, photo: Blob): Promise<void>; get(id: string): Promise<Blob | undefined> }

function paged<T>(items: T[], page: number): Page<T> {
  return { items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: items.length, page, pageSize: PAGE_SIZE }
}
const matches = (search: string | undefined, ...texts: string[]) => {
  const wanted = search?.trim().toLowerCase()
  return !wanted || texts.some((text) => text.toLowerCase().includes(wanted))
}
// crypto.randomUUID is missing when a preview is opened over plain http on the local network.
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

/** The whole back end, kept in this browser. Nothing is sent anywhere. */
export function createSampleApi(getStorage: () => Storage = () => window.localStorage, photoStore?: PhotoStore): Api {
  // Used when the browser blocks storage: changes then last until the page is closed.
  const memory = new Map<string, string>()

  function read(key: string) {
    try {
      return getStorage().getItem(key) ?? memory.get(key) ?? null
    } catch {
      return memory.get(key) ?? null
    }
  }
  function write(key: string, value: string | null) {
    memory.delete(key)
    try {
      const storage = getStorage()
      if (value === null) return storage.removeItem(key)
      try {
        return storage.setItem(key, value)
      } catch {
        // Full. What was saved before is still there, so keeping this in memory would hide the loss.
        if (storage.length > 0) throw new ApiError('storage')
      }
    } catch (error) {
      if (error instanceof ApiError) throw error
    }
    if (value !== null) memory.set(key, value)
  }
  function load(): Store {
    try {
      const saved: unknown = JSON.parse(read(STORE_KEY) ?? 'null')
      // A browser may hold demo careers from before the other content could be edited.
      if (isStore(saved)) return hasContent(saved) ? saved : { ...saved, content: contentSeed() }
    } catch {
      // Unreadable: start again from the sample data.
    }
    return createSeed()
  }
  const save = (store: Store) => write(STORE_KEY, JSON.stringify(store))

  const requireLogin = () => {
    const email = read(SESSION_KEY)
    if (!email) throw new ApiError('unauthorized')
    return { email }
  }
  function find<T extends { id: string }>(list: T[], id: string): T {
    const item = list.find((entry) => entry.id === id)
    if (!item) throw new ApiError('not_found')
    return item
  }
  const drop = <T extends { id: string }>(list: T[], id: string) => { list.splice(list.indexOf(find(list, id)), 1) }
  const withNames = (store: Store, career: Store['careers'][number]): Career => ({
    ...career, section: find(store.sections, career.sectionId), location: find(store.locations, career.locationId),
  })
  const newestFirst = (store: Store) =>
    store.careers.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).map((career) => withNames(store, career))

  const names = (key: 'sections' | 'locations'): NamesApi => ({
    async list({ page }) {
      requireLogin()
      return paged(load()[key], page)
    },
    async create(input: NameInput) {
      requireLogin()
      const store = load()
      const item: Section = { ...input, id: newId() }
      store[key].push(item)
      save(store)
      return item
    },
    async update(id, input) {
      requireLogin()
      const store = load()
      const item = Object.assign(find(store[key], id), input)
      save(store)
      return item
    },
    async remove(id) {
      requireLogin()
      const store = load()
      if (store.careers.some((career) => career[key === 'sections' ? 'sectionId' : 'locationId'] === id)) throw new ApiError('in_use')
      drop(store[key], id)
      save(store)
    },
  })

  const content = createSampleContent<Store>({ load, save, requireLogin, newId, paged, matches })

  return {
    content: content.visitors,
    auth: {
      async login(email, password) {
        if (email.trim().toLowerCase() !== SAMPLE_LOGIN.email || password !== SAMPLE_LOGIN.password) throw new ApiError('unauthorized')
        write(SESSION_KEY, SAMPLE_LOGIN.email)
        return { email: SAMPLE_LOGIN.email }
      },
      async logout() { write(SESSION_KEY, null) },
      async me() { return requireLogin() },
    },
    careers: {
      async list() { return newestFirst(load()).filter((career) => career.status === 'open') },
      async get(id) {
        const store = load()
        return withNames(store, find(store.careers, id))
      },
    },
    applications: {
      async submit({ cv, ...input }) {
        const store = load()
        const career = input.careerId === null ? null : find(store.careers, input.careerId)
        if (career?.status === 'closed') throw new ApiError('career_closed')
        store.applications.unshift({
          ...input, id: newId(), careerTitle: career?.titleEn ?? '', cvFileName: cv.name, appliedAt: new Date().toISOString(),
        })
        save(store)
      },
    },
    enquiries: { async submit() {} },
    newsletter: { async subscribe() {} },
    admin: {
      careers: {
        async list({ page, search }) {
          requireLogin()
          return paged(newestFirst(load()).filter((career) => matches(search, career.titleEn, career.titleAr)), page)
        },
        async get(id) {
          requireLogin()
          const store = load()
          return withNames(store, find(store.careers, id))
        },
        async create(input) {
          requireLogin()
          const store = load()
          const career = { ...input, id: newId(), createdAt: new Date().toISOString() }
          store.careers.push(career)
          save(store)
          return withNames(store, career)
        },
        async update(id, input) {
          requireLogin()
          const store = load()
          const career = Object.assign(find(store.careers, id), input)
          save(store)
          return withNames(store, career)
        },
        async remove(id) {
          requireLogin()
          const store = load()
          drop(store.careers, id)
          save(store)
        },
      },
      applications: {
        async list({ page, search, careerId }) {
          requireLogin()
          const found = load().applications.filter((entry) =>
            matches(search, entry.fullName, entry.email) && (!careerId || (careerId === GENERAL ? entry.careerId === null : entry.careerId === careerId)))
          return paged(found.toSorted((a, b) => b.appliedAt.localeCompare(a.appliedAt)), page)
        },
        async get(id) {
          requireLogin()
          return find(load().applications, id)
        },
        async downloadCv(id) {
          requireLogin()
          find(load().applications, id)
          // Only the file name is kept in sample mode, so everyone gets the same example file.
          const response = await fetch('/sample/cv.pdf')
          if (!response.ok) throw new ApiError('server')
          return response.blob()
        },
        async remove(id) {
          requireLogin()
          const store = load()
          drop(store.applications, id)
          save(store)
        },
      },
      sections: names('sections'),
      locations: names('locations'),
      content: content.admin,
      reorder: content.reorder,
      photos: {
        async upload(photo, size) {
          requireLogin()
          if (!photoStore) throw new ApiError('storage')
          const id = newId()
          await photoStore.put(id, photo).catch(() => { throw new ApiError('storage') })
          return { src: DEMO_PHOTO + id, ...size }
        },
      },
    },
  }
}
