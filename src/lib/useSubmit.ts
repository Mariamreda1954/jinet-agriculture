import { useRef, useState, type FormEvent } from 'react'
import { ApiError } from './api'

/** How long presses right after sending are taken for impatience, not for a new message. */
const PAUSE = 1000

type State = { status: 'idle' | 'sending' | 'sent' | 'error'; error?: ApiError }

/**
 * Sends a form once at a time. submit resolves to true only when this call was sent.
 * onRefused gets the fields the backend did not accept, with its reasons.
 */
export function useSubmit<T>(send: (input: T) => Promise<void>, onRefused?: (fields: Record<string, string>) => void) {
  const [state, setState] = useState<State>({ status: 'idle' })
  // A ref, because a double click comes before the next render.
  const busy = useRef(false)
  const sentAt = useRef(0)

  async function submit(input: T): Promise<boolean> {
    if (busy.current) return false
    busy.current = true
    setState({ status: 'sending' })
    try {
      await send(input)
      sentAt.current = Date.now()
      setState({ status: 'sent' })
      return true
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : new ApiError('server')
      setState({ status: 'error', error })
      onRefused?.(error.fields)
      return false
    } finally {
      busy.current = false
    }
  }
  /** For <form onSubmit>. Without it, a second press would check the emptied form and show errors beside the thanks. */
  const whenReady = (handler: (event: FormEvent<HTMLFormElement>) => void) => (event: FormEvent<HTMLFormElement>) => {
    if (Date.now() - sentAt.current < PAUSE) event.preventDefault()
    else handler(event)
  }
  /** For a form that did not pass its checks: earlier thanks or failures no longer apply. */
  const forget = () => setState({ status: 'idle' })

  return { submit, whenReady, forget, ...state }
}
