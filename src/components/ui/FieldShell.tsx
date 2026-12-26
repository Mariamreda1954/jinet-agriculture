import type { ReactNode } from 'react'

export type FieldBase = { label: string; name: string; error?: string; hint?: string; required?: boolean }

/** Attributes that tie a control to its hint and error. */
export function describe(id: string, { error, hint }: Pick<FieldBase, 'error' | 'hint'>) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return { id, 'aria-invalid': error ? (true as const) : undefined, 'aria-describedby': ids || undefined }
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-burgundy">{error}</p>
}

export function FieldShell({ id, label, hint, error, children }: Omit<FieldBase, 'name' | 'required'> & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {hint && <p id={`${id}-hint`} className="mb-1.5 text-sm text-brown">{hint}</p>}
      {children}
      <FieldError id={id} error={error} />
    </div>
  )
}
