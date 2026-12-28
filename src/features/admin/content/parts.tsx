'use client'
import { useId, useRef, type ReactNode } from 'react'
import { get, useController, useFieldArray, useFormContext } from 'react-hook-form'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field } from '@/components/ui/Field'
import { FieldError } from '@/components/ui/FieldShell'
import { Select, type Option } from '@/components/ui/Select'
import { useErrorText } from '@/lib/useErrorText'

export const textButton = 'min-h-11 font-semibold underline underline-offset-4 disabled:opacity-50'

/** The message of a field anywhere in the form, such as steps.0.title.ar. */
export function useFieldError() {
  const errorText = useErrorText()
  const { formState: { errors } } = useFormContext()
  return (name: string) => {
    const error = get(errors, name) as { message?: string; root?: { message?: string } } | undefined
    return errorText.field(error?.message ?? error?.root?.message)
  }
}

const languages = [{ code: 'en', label: 'English', dir: 'ltr' }, { code: 'ar', label: 'Arabic', dir: 'rtl' }] as const
type Pair = { name: string; label: string; look?: 'line' | 'box'; optional?: boolean; hint?: string; rows?: number }

/** One text in both languages, side by side. */
export function Pair({ name, label, look = 'line', optional = false, hint, rows }: Pair) {
  const { register } = useFormContext()
  const error = useFieldError()
  const note = [optional && 'Optional.', hint].filter(Boolean).join(' ') || undefined
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {languages.map(({ code, label: language, dir }) => {
        const path = `${name}.${code}`
        const shared = { label: `${label} (${language})`, lang: code, dir, required: !optional, hint: note, error: error(path), ...register(path) }
        return look === 'line' ? <Field key={code} {...shared} /> : <Field key={code} multiline rows={rows} {...shared} />
      })}
    </div>
  )
}

export function Line({ name, label, type = 'text', optional = false, hint, inputMode }: { name: string; label: string; type?: string; optional?: boolean; hint?: string; inputMode?: 'numeric' }) {
  const { register } = useFormContext()
  const error = useFieldError()
  return <Field label={label} type={type} inputMode={inputMode} required={!optional} hint={[optional && 'Optional.', hint].filter(Boolean).join(' ') || undefined} error={error(name)} {...register(name)} />
}

export function Choice({ name, label, options, hint }: { name: string; label: string; options: Option[]; hint?: string }) {
  const { register } = useFormContext()
  const error = useFieldError()
  return <Select label={label} required options={options} hint={hint} error={error(name)} {...register(name)} />
}

/** what: the fact in words, for people who hear the page. */
export function Confirmed({ name, what }: { name: string; what: string }) {
  const { register } = useFormContext()
  return <Checkbox label={<>Confirmed by Jinet<span className="sr-only">: {what}</span></>} hint="Until this is ticked, visitors do not see it." {...register(name)} />
}

/** A fact and its tick box, kept together. */
export const Fact = ({ children, name, what }: { children: ReactNode; name: string; what: string }) => (
  <div className="space-y-3">{children}<Confirmed name={name} what={what} /></div>
)

/** Several choices from a list, such as the months of a season. */
export function Choices<T extends string | number>({ name, label, options, optional = false }: { name: string; label: string; options: { value: T; label: string }[]; optional?: boolean }) {
  const { field: { value, onChange, onBlur, ref } } = useController({ name })
  const chosen = value as T[]
  const message = useFieldError()(name)
  const id = useId()
  return (
    <fieldset aria-describedby={message ? `${id}-error` : undefined}>
      <legend className="mb-1.5 font-semibold">{label}</legend>
      {optional && <p className="mb-1.5 text-sm text-brown">Optional.</p>}
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {options.map((option, i) => (
          <Checkbox
            key={option.value} name={name} label={option.label} ref={i === 0 ? ref : undefined} onBlur={onBlur} checked={chosen.includes(option.value)}
            // In the order of the list, whatever the order of ticking.
            onChange={(event) => onChange(options.map((each) => each.value).filter((each) => (each === option.value ? event.target.checked : chosen.includes(each))))}
          />
        ))}
      </div>
      <FieldError id={id} error={message} />
    </fieldset>
  )
}

/** Repeating rows, such as the steps of a service. */
export function Rows({ name, label, one, empty, children }: { name: string; label: string; one: string; empty: object; children: (path: string, number: number) => ReactNode }) {
  const { fields, append, remove, swap } = useFieldArray({ name })
  const box = useRef<HTMLFieldSetElement>(null)
  const message = useFieldError()(name)
  const id = useId()
  /** The pressed button may be gone, so the next place to work gets the focus. */
  const focusRow = (index: number) => requestAnimationFrame(() => {
    const target = box.current?.querySelector<HTMLElement>(index < 0 ? '[data-add]' : `[data-row="${index}"]`)
    target?.focus()
  })
  const move = (from: number, to: number) => { swap(from, to); focusRow(to) }
  return (
    <fieldset ref={box} className="border border-greige p-4 md:p-6">
      <legend className="px-2 text-heading font-semibold text-green">{label}</legend>
      <p className="mb-4 text-sm text-brown">Optional.</p>
      <ol className="space-y-8">
        {fields.map((field, i) => (
          <li key={field.id} data-row={i} tabIndex={-1} aria-label={`${one} ${i + 1}`} className="space-y-4 border-s-4 border-greige ps-4">
            <div className="flex flex-wrap items-center gap-x-5">
              <p className="me-auto font-semibold">{one} {i + 1}</p>
              <button type="button" className={textButton} disabled={i === 0} aria-label={`Move ${one.toLowerCase()} ${i + 1} up`} onClick={() => move(i, i - 1)}>Up</button>
              <button type="button" className={textButton} disabled={i === fields.length - 1} aria-label={`Move ${one.toLowerCase()} ${i + 1} down`} onClick={() => move(i, i + 1)}>Down</button>
              <button type="button" className={textButton} aria-label={`Remove ${one.toLowerCase()} ${i + 1}`} onClick={() => { remove(i); focusRow(Math.min(i, fields.length - 2)) }}>Remove</button>
            </div>
            {children(`${name}.${i}`, i + 1)}
          </li>
        ))}
      </ol>
      <FieldError id={id} error={message} />
      <button type="button" data-add className={`${textButton} mt-4`} onClick={() => append(empty)}>Add {one.toLowerCase()}</button>
    </fieldset>
  )
}

export const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-6 border-t border-greige pt-6"><h2 className="text-heading text-green">{title}</h2>{children}</section>
)
