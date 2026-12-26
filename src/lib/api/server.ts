import { readEnv } from '../env'
import { createSampleApi } from './sample'
import { allPages, ApiError, type Career, type Page } from './types'

type ServerCareers = { list(): Promise<Career[]>; get(id: string): Promise<Career | null> }

/** First data for the public careers pages. Server only: it uses the private backend address. */
export function getServerCareers(): ServerCareers {
  const { mode, backendUrl } = readEnv(process.env)
  if (mode === 'sample') {
    // Never touches browser storage on the server, so visitors always start from the sample data.
    const { careers } = createSampleApi(() => { throw new Error('no storage on the server') })
    return { list: careers.list, get: (id) => orNull(careers.get(id)) }
  }
  async function read<T>(path: string): Promise<T> {
    const response = await fetch(`${backendUrl}${path}`, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (response.status === 404) throw new ApiError('not_found')
    if (!response.ok) throw new ApiError('server')
    return response.json() as Promise<T>
  }
  return {
    list: () => allPages((page) => read<Page<Career>>(`/careers?page=${page}`)),
    get: (id) => orNull(read<Career>(`/careers/${encodeURIComponent(id)}`)),
  }
}

async function orNull(career: Promise<Career>): Promise<Career | null> {
  try {
    return await career
  } catch (error) {
    if (error instanceof ApiError && error.code === 'not_found') return null
    throw error
  }
}
