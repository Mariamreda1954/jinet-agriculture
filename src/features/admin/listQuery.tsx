'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { useQueryFilters } from '@/components/ui/FilterBar'

/** Search, filters and page number of a list, kept in the address. Any new search or filter starts at page 1. */
export function useListQuery() {
  const { get, set } = useQueryFilters()
  const page = Number(get('page'))
  return {
    get,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    setPage: (next: number) => set({ page: next > 1 ? String(next) : '', saved: '' }),
    filter: (changes: Record<string, string>) => set({ ...changes, page: '', saved: '' }),
  }
}

export function SearchBox({ label, value, onSearch }: { label: string; value: string; onSearch: (words: string) => void }) {
  const [words, setWords] = useState(value)
  return (
    <form role="search" onSubmit={(event) => { event.preventDefault(); onSearch(words.trim()) }} className="flex items-end gap-3">
      <div className="min-w-0 grow"><Field label={label} name="search" type="search" value={words} onChange={(event) => setWords(event.target.value)} /></div>
      <Button type="submit" look="outline">Search</Button>
    </form>
  )
}
