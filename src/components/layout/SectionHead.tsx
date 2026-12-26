import type { ReactNode } from 'react'

/** Title and short text, with the section's link at the far side on wide screens. */
export function SectionHead({ title, text, link, className = '' }: { title: string; text?: string; link?: ReactNode; className?: string }) {
  return (
    <div className={`mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-4 md:mb-14 ${className}`}>
      <div className="max-w-3xl">
        <h2 className="text-title">{title}</h2>
        {text && <p className="mt-3 text-lg">{text}</p>}
      </div>
      {link}
    </div>
  )
}
