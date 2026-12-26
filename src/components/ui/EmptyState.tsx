import type { ReactNode } from 'react'

export function EmptyState({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-5 bg-greige/50 px-6 py-10">
      <p className="font-subtitle text-xl text-brown">{text}</p>
      {children}
    </div>
  )
}
