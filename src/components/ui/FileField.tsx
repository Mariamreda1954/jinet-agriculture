import { useId, type ComponentProps } from 'react'
import { describe, FieldShell, type FieldBase } from './FieldShell'

export function FileField({ label, error, hint, required, ...props }: FieldBase & ComponentProps<'input'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input
        {...props} {...describe(id, { error, hint })} type="file" aria-required={required || undefined}
        className="control file:me-4 file:border-0 file:bg-green file:px-4 file:py-1.5 file:font-semibold file:text-white"
      />
    </FieldShell>
  )
}
