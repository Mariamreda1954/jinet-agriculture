'use client'
import { useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Notice } from '@/components/ui/Notice'
import type { ApiError } from '@/lib/api'
import { useErrorText } from '@/lib/useErrorText'
import { textButton } from './content/parts'
import { useAdminError } from './useAdminData'

type Props<T> = {
  name: (row: T) => string
  /** What else happens, shown before deleting. */
  warning: string
  remove: (id: string) => Promise<void>
  rows: T[]
  page: number
  setPage: (page: number) => void
  reload: () => void
}

/** Deleting from a list: the button, the question before it, and what came of it. Put the table inside `box`. */
export function useDelete<T extends { id: string }>({ name, warning, remove, rows, page, setPage, reload }: Props<T>) {
  const errorText = useErrorText()
  const onError = useAdminError()
  const [asking, setAsking] = useState<T>()
  const [done, setDone] = useState('')
  const [failure, setFailure] = useState<ApiError | null>(null)
  const busy = useRef(false)
  const table = useRef<HTMLDivElement>(null)

  const clear = () => { setDone(''); setFailure(null) }
  async function confirm(row: T) {
    setAsking(undefined)
    if (busy.current) return
    busy.current = true
    clear()
    try {
      await remove(row.id)
      setDone(`“${name(row)}” is deleted.`)
      // The pressed button goes with its row, so the table takes the focus.
      table.current?.focus()
      if (rows.length === 1 && page > 1) setPage(page - 1)
    } catch (cause) {
      setFailure(onError(cause))
    }
    // Also after a failure: someone else may have changed the list.
    reload()
    busy.current = false
  }

  return {
    clear,
    done,
    button: (row: T) => <button type="button" aria-label={`Delete ${name(row)}`} onClick={() => { clear(); setAsking(row) }} className={`-my-2 text-burgundy ${textButton}`}>Delete</button>,
    notices: (
      <>
        {done && <Notice look="success" className="mb-6">{done}</Notice>}
        {failure && <Notice look="error" className="mb-6">{errorText.api(failure)}</Notice>}
      </>
    ),
    box: (children: ReactNode) => (
      <>
        <div ref={table} tabIndex={-1} className="outline-none">{children}</div>
        {asking && (
          <Dialog title={`Delete “${name(asking)}”?`} onClose={() => setAsking(undefined)}>
            <p className="mb-6">This cannot be undone. {warning}</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setAsking(undefined)}>Keep it</Button>
              <Button look="outline" onClick={() => void confirm(asking)}>Delete</Button>
            </div>
          </Dialog>
        )}
      </>
    ),
  }
}
