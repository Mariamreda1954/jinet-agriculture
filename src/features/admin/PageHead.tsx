import type { ReactNode } from 'react'

/** The title may be a candidate's name in Arabic, which the brand never sets in italics. */
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 lang={/\p{Script=Arabic}/u.test(title) ? 'ar' : undefined} dir="auto" className="min-w-0 break-words text-title text-green">{title}</h1>
      {children}
    </div>
  )
}
