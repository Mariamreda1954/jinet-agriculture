import type { CSSProperties, ReactNode } from 'react'

export type BracketTone = 'lime' | 'green' | 'brown' | 'greige' | 'black'

/** The pair of brackets from the design. They are drawn in site.css (.bk), so they stretch with their content. */
export function Brackets({ tone = 'lime', className = '', children }: { tone?: BracketTone; className?: string; children: ReactNode }) {
  return <div className={`bk ${className}`} style={{ '--bc': `var(--color-${tone})` } as CSSProperties}>{children}</div>
}
