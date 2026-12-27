'use client'
import { useSyncExternalStore, type ReactNode } from 'react'

const never = () => () => {}

/** The inside of a public form. It waits for the page's code, because anything typed or sent before that would be lost. */
export function FormBody({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(never, () => true, () => false)
  return <fieldset disabled={!ready} className="whole">{children}</fieldset>
}
