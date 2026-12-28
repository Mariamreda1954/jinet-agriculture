const FRESH = 60_000
const PATIENCE = 2_000
const REST = 10_000

/**
 * Remembers the last answer. After a minute it asks again. A visitor waits two seconds at most: then the
 * last answer is shown or, when there is none yet, the browser goes on asking. After a failure it leaves the backend alone for ten seconds.
 */
export function lastGood<T>(load: () => Promise<T>): () => Promise<T> {
  let kept: { value: T; at: number } | undefined
  let failed: { error: unknown; at: number } | undefined
  let running: Promise<T> | undefined

  return async () => {
    if (kept && Date.now() - kept.at < FRESH) return kept.value
    if (!running && failed && Date.now() - failed.at < REST) {
      if (kept) return kept.value
      throw failed.error
    }
    running ??= load().then(
      (value) => { kept = { value, at: Date.now() }; failed = undefined; return value },
      (error) => { failed = { error, at: Date.now() }; throw error },
    ).finally(() => { running = undefined })
    const last = kept
    let timer: ReturnType<typeof setTimeout> | undefined
    const enough = new Promise<T>((_, reject) => { timer = setTimeout(() => reject(new Error('The backend is slow to answer.')), PATIENCE) })
    return Promise.race([running, enough]).catch((error) => {
      if (last) return last.value
      throw error
    }).finally(() => clearTimeout(timer))
  }
}
