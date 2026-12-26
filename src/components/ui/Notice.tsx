import type { ReactNode } from 'react'

const looks = {
  info: 'border-green bg-greige/40 text-green',
  success: 'border-green bg-lime text-green',
  error: 'border-burgundy bg-white text-burgundy',
}

/** Errors interrupt screen readers; other notices wait their turn. */
export function Notice({ look = 'info', children, className = '' }: { look?: keyof typeof looks; children: ReactNode; className?: string }) {
  return <div role={look === 'error' ? 'alert' : 'status'} className={`border-s-4 px-4 py-3 font-semibold ${looks[look]} ${className}`}>{children}</div>
}
