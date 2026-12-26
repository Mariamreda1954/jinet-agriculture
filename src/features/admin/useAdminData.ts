'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '@/lib/api'

const toApiError = (error: unknown) => (error instanceof ApiError ? error : new ApiError('server'))

/** Sends an expired session to login, and brings the user back afterwards. Other errors are returned to show. */
export function useAdminError() {
  const router = useRouter()
  const path = usePathname()
  return useCallback((cause: unknown): ApiError | null => {
    const error = toApiError(cause)
    if (error.code !== 'unauthorized') return error
    const { pathname, search } = window.location
    router.replace(`/admin/login?next=${encodeURIComponent((pathname || path) + search)}`)
    return null
  }, [router, path])
}

type Loaded<T> = { key: string; data?: T; error?: ApiError }

/** Loads data for a page. `key` names what is being loaded, so an old answer never replaces a newer one. */
export function useAdminData<T>(key: string, load: () => Promise<T>) {
  const onError = useAdminError()
  const [round, setRound] = useState(0)
  const [loaded, setLoaded] = useState<Loaded<T>>()
  const current = `${key}#${round}`

  useEffect(() => {
    let active = true
    load().then(
      (data) => { if (active) setLoaded({ key: current, data }) },
      (cause) => {
        const error = active ? onError(cause) : null
        if (error) setLoaded({ key: current, error })
      },
    )
    return () => { active = false }
    // `load` changes on every render; `current` says when there is something new to load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const now = loaded?.key === current ? loaded : undefined
  const state = !now ? 'loading' : now.error ? 'error' : 'ready'
  // While loading, the last answer stays available, so that page buttons do not vanish under the pointer.
  return { state, data: now ? now.data : loaded?.data, error: now?.error, reload: useCallback(() => setRound((n) => n + 1), []) } as const
}
