import type { ReactNode } from 'react'
import { AdminGuard } from '@/features/admin/AdminGuard'
import { AdminShell } from '@/features/admin/AdminShell'

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <AdminGuard><AdminShell>{children}</AdminShell></AdminGuard>
}
