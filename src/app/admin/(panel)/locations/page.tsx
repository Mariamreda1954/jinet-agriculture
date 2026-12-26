'use client'
import { NamesManager } from '@/features/admin/NamesManager'
import { getApi } from '@/lib/api'

export default function LocationsPage() {
  return <NamesManager title="Locations" singular="location" resource={getApi().admin.locations} />
}
