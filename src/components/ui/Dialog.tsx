'use client'
import { useTranslations } from 'next-intl'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

/** Render it to open it. The browser's own modal keeps focus inside and gives it back on close. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const t = useTranslations('ui')
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] bg-white p-6 text-black backdrop:bg-black/60 md:p-8"
    >
      <div className="mb-6 flex items-start justify-between gap-6">
        <h2 id={titleId} className="text-heading text-green">{title}</h2>
        <button type="button" onClick={onClose} className="-m-2 p-2 underline underline-offset-4">{t('close')}</button>
      </div>
      {children}
    </dialog>
  )
}
