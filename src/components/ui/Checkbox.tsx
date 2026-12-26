import { useId, type ComponentProps, type ReactNode } from 'react'
import { describe, FieldError, type FieldBase } from './FieldShell'

type Props = Omit<FieldBase, 'label'> & Omit<ComponentProps<'input'>, 'name'> & { label: ReactNode }

export function Checkbox({ label, error, hint, required, ...props }: Props) {
  const id = useId()
  return (
    <div>
      <div className="flex items-start gap-3">
        <input {...props} {...describe(id, { error, hint })} type="checkbox" aria-required={required || undefined} className="mt-0.5 size-6 shrink-0 accent-green" />
        <label htmlFor={id}>{label}</label>
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-brown">{hint}</p>}
      <FieldError id={id} error={error} />
    </div>
  )
}
