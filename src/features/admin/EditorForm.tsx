'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { FormProvider, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Notice } from '@/components/ui/Notice'
import { ApiError } from '@/lib/api'
import { useErrorText } from '@/lib/useErrorText'
import { useAdminError } from './useAdminData'
import { useDraft } from './useDraft'
import { useLeaveGuard } from './useLeaveGuard'

type Props<Values extends FieldValues, Input> = {
  form: UseFormReturn<Values, unknown, Input>
  /** What is being edited, such as "career". */
  what: string
  draftKey: string
  empty: Values
  onSave: (input: Input) => Promise<unknown>
  /** Where to go once it is saved. */
  after: string
  intro: string
  children: ReactNode
}

/** The backend may name one line of a list, such as skillsEn.0. The form shows it at the box that holds the list. */
function fieldFor(values: unknown, path: string) {
  const found: string[] = []
  let node = values
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null || !(part in node)) break
    found.push(part)
    node = (node as Record<string, unknown>)[part]
  }
  return found.join('.')
}

/** An admin form that keeps unsaved work, asks before leaving, and shows the backend's errors beside the fields. */
export function EditorForm<Values extends FieldValues, Input>({ form, what, draftKey, empty, onSave, after, intro, children }: Props<Values, Input>) {
  const router = useRouter()
  const errorText = useErrorText()
  const onError = useAdminError()
  const { saved, save, clear } = useDraft<Values>(draftKey)
  const [failure, setFailure] = useState<ApiError | null>(null)
  // Stays on after a save, while the list opens. Otherwise a second click would add the item twice.
  const [saving, setSaving] = useState(false)
  const lock = useRef(false)
  const { handleSubmit, setError, getValues, reset, subscribe, formState: { isSubmitting, isDirty } } = form
  const { target, stay } = useLeaveGuard(isDirty)

  // Kept while typing, so the browser's Back button loses nothing.
  useEffect(() => {
    if (!isDirty || saved) return
    save(getValues())
    return subscribe({ formState: { values: true }, callback: ({ values }) => save(values as Values) })
  }, [isDirty, saved, save, getValues, subscribe])

  async function store(input: Input) {
    if (lock.current) return
    lock.current = true
    setSaving(true)
    setFailure(null)
    try {
      await onSave(input)
      clear()
      router.push(after)
    } catch (cause) {
      lock.current = false
      setSaving(false)
      if (cause instanceof ApiError && cause.code === 'unauthorized') save(getValues())
      const error = onError(cause)
      setFailure(error)
      for (const [path, message] of Object.entries(error?.fields ?? {})) {
        const name = fieldFor(getValues(), path)
        if (name) setError(name as Path<Values>, { message })
      }
    }
  }

  return (
    <>
      {saved && (
        <Notice className="mb-8">
          <p className="mb-3">You have a draft that was not saved. Use it or discard it to continue.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => { reset({ ...empty, ...saved } as Values & DefaultValues<Values>, { keepDefaultValues: true }); clear() }}>Use the draft</Button>
            <Button look="outline" onClick={clear}>Discard it</Button>
          </div>
        </Notice>
      )}
      <FormProvider {...form}>
        <form onSubmit={(event: FormEvent) => void handleSubmit(store)(event)} noValidate>
          {/* Waits for that choice: otherwise new typing would either replace the older draft or be lost. */}
          <fieldset disabled={saved !== null} className="space-y-6">
            <p className="text-brown">{intro}</p>
            {children}
            {failure && <Notice look="error">{errorText.api(failure)}</Notice>}
            <Button type="submit" disabled={isSubmitting || saving}>Save {what}</Button>
          </fieldset>
        </form>
      </FormProvider>
      {target && (
        <Dialog title="Leave without saving?" onClose={stay}>
          <p className="mb-6">Your changes to this {what} will be lost.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={stay}>Keep editing</Button>
            <Button look="outline" onClick={() => { clear(); router.push(target) }}>Leave</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
