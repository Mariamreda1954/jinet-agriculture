'use client'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { EmptyState } from './EmptyState'
import { Notice } from './Notice'

export type Column<T> = { key: string; header: string; cell: (row: T) => ReactNode }
type Props<T> = {
  caption: string
  columns: Column<T>[]
  rows: T[]
  state: 'loading' | 'error' | 'ready'
  onRetry: () => void
  emptyText: string
  /** For a table with few columns, which fits a phone without scrolling. */
  narrow?: boolean
}

export function DataTable<T extends { id: string }>({ caption, columns, rows, state, onRetry, emptyText, narrow = false }: Props<T>) {
  const t = useTranslations('ui')
  if (state === 'loading') return <p role="status" className="py-10 text-brown">{t('loading')}</p>
  if (state === 'error') {
    return (
      <Notice look="error">
        <p className="mb-3">{t('error')}</p>
        <Button look="outline" onClick={onRetry}>{t('retry')}</Button>
      </Notice>
    )
  }
  if (rows.length === 0) return <EmptyState text={emptyText} />
  return (
    // Focusable so that keyboard users can scroll a wide table on a narrow screen.
    <div className="overflow-x-auto" role="region" aria-label={caption} tabIndex={0}>
      <table className={`w-full border-collapse text-start ${narrow ? '' : 'min-w-3xl'}`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-green text-green">
            {columns.map((c) => <th key={c.key} scope="col" className="px-3 py-3 text-start font-semibold">{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-greige hover:bg-greige/30">
              {columns.map((c) => <td key={c.key} className="px-3 py-3 align-top">{c.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
