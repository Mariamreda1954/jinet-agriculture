'use client'
import { NamesManager } from '@/features/admin/NamesManager'
import { getApi } from '@/lib/api'

export default function SectionsPage() {
  return <NamesManager title="Sections" singular="section" resource={getApi().admin.sections} />
}
