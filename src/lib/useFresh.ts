import { useEffect, useState } from 'react'
import { ApiError, isSample } from '@/lib/api'

/**
 * Shows what the server sent. Asks again from the browser when the server had nothing, and always in
 * the demo, where what is added in the admin exists only in this browser.
 */
export function useFresh<T>(initial: T | null, load: () => Promise<T>) {
  const [data, setData] = useState(initial)
  const [error, setError] = useState<ApiError>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isSample && initial && attempt === 0) return
    let current = true
    load().then(
      (value) => { if (current) { setData(value); setError(undefined) } },
      (cause) => { if (current) setError(cause instanceof ApiError ? cause : new ApiError('server')) },
    )
    return () => { current = false }
    // load is a new function on every render; only a retry should run it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  return { data, error, retry: () => { setError(undefined); setAttempt((n) => n + 1) } }
}
