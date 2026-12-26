import type { Metadata } from 'next'
import { CareerEditor } from '@/features/admin/CareerForm'

export const metadata: Metadata = { title: 'Add career' }

export default function NewCareerPage() {
  return <CareerEditor />
}
