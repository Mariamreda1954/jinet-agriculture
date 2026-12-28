import { connection } from 'next/server'
import { readEnv } from '../env'
import type { Items, Kind } from './content'
import { lastGood } from './lastGood'
import { createSampleApi } from './sample'
import { allPages, ApiError, type Career, type Page } from './types'

type ServerCareers = { list(): Promise<Career[]>; get(id: string): Promise<Career | null> }

// Never touches browser storage, so visitors always start from the sample data.
const serverSample = () => createSampleApi(() => { throw new Error('no storage on the server') })

/** First data for the public careers pages. Server only: it uses the private backend address. */
export function getServerCareers(): ServerCareers {
  const { mode, backendUrl } = readEnv(process.env)
  if (mode === 'sample') {
    const { careers } = serverSample()
    return { list: careers.list, get: (id) => orNull(careers.get(id)) }
  }
  return {
    list: () => allPages((page) => read<Page<Career>>(backendUrl, `/careers?page=${page}`)),
    get: (id) => orNull(read<Career>(backendUrl, `/careers/${encodeURIComponent(id)}`)),
  }
}

type ServerContent = {
  /** null: the backend has not answered yet, so the browser tries again. */
  list<K extends Kind>(kind: K): Promise<Items[K][] | null>
  /** null: there is no such item, or it is hidden. undefined: no answer yet. */
  get<K extends Kind>(kind: K, slug: string): Promise<Items[K] | null | undefined>
}

const remembered = new Map<string, () => Promise<unknown>>()
/** One memory for each address. Made-up addresses must not fill the server, so the oldest make room. */
function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
  const reader = remembered.get(key) ?? lastGood(load)
  remembered.delete(key)
  remembered.set(key, reader)
  if (remembered.size > 500) remembered.delete(remembered.keys().next().value!)
  return reader() as Promise<T>
}

/** Projects, services, products and news for the public pages. Server only. */
export function getServerContent(): ServerContent {
  const { mode, backendUrl } = readEnv(process.env)
  if (mode === 'sample') {
    const { content } = serverSample()
    return { list: (kind) => content[kind].list(), get: (kind, slug) => orNull(content[kind].get(slug)) }
  }
  return {
    async list<K extends Kind>(kind: K) {
      // Staff change these at any time, so the page is made for each visit and the build needs no backend.
      await connection()
      return remember(`${backendUrl}/${kind}`, () => allPages((page) => read<Page<Items[K]>>(backendUrl, `/${kind}?page=${page}`))).catch(() => null)
    },
    async get<K extends Kind>(kind: K, slug: string) {
      await connection()
      const path = `/${kind}/${encodeURIComponent(slug)}`
      return remember(backendUrl + path, () => orNull(read<Items[K]>(backendUrl, path))).catch(() => undefined)
    },
  }
}

async function read<T>(backendUrl: string | undefined, path: string): Promise<T> {
  const response = await fetch(`${backendUrl}${path}`, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(10_000) })
  if (response.status === 404) throw new ApiError('not_found')
  if (!response.ok) throw new ApiError('server')
  return response.json() as Promise<T>
}

async function orNull<T>(item: Promise<T>): Promise<T | null> {
  try {
    return await item
  } catch (error) {
    if (error instanceof ApiError && error.code === 'not_found') return null
    throw error
  }
}
