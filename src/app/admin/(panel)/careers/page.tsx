import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CareerTable } from '@/features/admin/CareerTable'

export const metadata: Metadata = { title: 'Careers' }

export default function CareersPage() {
  return <Suspense><CareerTable /></Suspense>
}
