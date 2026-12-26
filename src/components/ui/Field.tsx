import { useId, type ComponentProps } from 'react'
import { describe, FieldShell, type FieldBase } from './FieldShell'

type Props = FieldBase & { dir?: 'ltr' | 'rtl' } & (
  | ({ multiline?: false } & ComponentProps<'input'>)
  | ({ multiline: true } & ComponentProps<'textarea'>)
)

/** Drops the switch that is ours, not an HTML attribute. */
function without<T extends { multiline?: boolean }>(props: T): Omit<T, 'multiline'> {
  const rest = { ...props }
  delete rest.multiline
  return rest
}

/** A labelled text control. Pass dir="ltr" for email, phone and links, which read left to right in Arabic too. */
export function Field({ label, error, hint, required, ...props }: Props) {
  const id = useId()
  // aria-required, not required: our own translated messages replace the browser's.
  const shared = { ...describe(id, { error, hint }), 'aria-required': required || undefined }
 
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      {props.multiline
        ? <textarea rows={5} {...without(props)} {...shared} className="control" />
        : <input type="text" {...without(props)} {...shared} className="control" />}
    </FieldShell>
  )
}
