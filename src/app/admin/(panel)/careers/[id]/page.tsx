import type { Metadata } from 'next'
import { CareerEditor } from '@/features/admin/CareerForm'

export const metadata: Metadata = { title: 'Edit career' }

export default async function EditCareerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <CareerEditor key={id} id={decodeURIComponent(id)} />
}
