import { useId, type ComponentProps } from 'react'
import { describe, FieldShell, type FieldBase } from './FieldShell'

export type Option = { value: string; label: string }
type Props = FieldBase & ComponentProps<'select'> & { options: Option[]; placeholder?: string }

export function Select({ label, error, hint, required, options, placeholder, ...props }: Props) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <select {...props} {...describe(id, { error, hint })} aria-required={required || undefined} className="control appearance-none pe-11">
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <svg viewBox="0 0 12 8" aria-hidden="true" className="pointer-events-none absolute end-4 top-1/2 w-3 -translate-y-1/2 text-green" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M1 1l5 5 5-5" />
        </svg>
      </div>
    </FieldShell>
  )
}
