import { useCallback, useState } from 'react'

/** Keeps unsaved work in this tab. `saved` is what an earlier visit left behind; saving does not change it. */
export function useDraft<T>(key: string) {
  const name = `jinet-draft:${key}`
  const [saved, setSaved] = useState<T | null>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(name) ?? 'null') as T | null
    } catch {
      return null
    }
  })
  const save = useCallback((value: T) => {
    try {
      sessionStorage.setItem(name, JSON.stringify(value))
    } catch {
      // Storage is full or blocked: the draft is a help, not a promise.
    }
  }, [name])
  const clear = useCallback(() => {
    try {
      sessionStorage.removeItem(name)
    } catch {}
    setSaved(null)
  }, [name])
  return { saved, save, clear }
}
