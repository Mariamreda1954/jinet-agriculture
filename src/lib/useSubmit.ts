import { useRef, useState } from 'react'
import { ApiError } from './api'

type State = { status: 'idle' | 'sending' | 'sent' | 'error'; error?: ApiError }

/** Sends a form once at a time. submit resolves to true only when this call was sent. */
export function useSubmit<T>(send: (input: T) => Promise<void>) {
  const [state, setState] = useState<State>({ status: 'idle' })
  // A ref, because a double click comes before the next render.
  const busy = useRef(false)

  async function submit(input: T): Promise<boolean> {
    if (busy.current) return false
    busy.current = true
    setState({ status: 'sending' })
    try {
      await send(input)
      setState({ status: 'sent' })
      return true
    } catch (cause) {
      setState({ status: 'error', error: cause instanceof ApiError ? cause : new ApiError('server') })
      return false
    } finally {
      busy.current = false
    }
  }
  return { submit, ...state }
}
