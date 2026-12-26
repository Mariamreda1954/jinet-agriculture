import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = { title: 'Sections' }

export default function SectionsLayout({ children }: { children: ReactNode }) {
  return children
}
