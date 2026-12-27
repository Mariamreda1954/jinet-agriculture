import type { ReactNode } from 'react'
import { Brackets } from '@/brand/Brackets'

export function PageHeader({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="ph">
      <div className="w"><Brackets><h1>{title}</h1><p>{lead}</p>{children}</Brackets></div>
    </div>
  )
}
