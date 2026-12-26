'use client'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Select, type Option } from './Select'

export type Filter = { name: string; label: string; options: Option[] }

/** Filter choices live in the address, so they survive a reload and can be shared. */
export function useQueryFilters() {
  const params = useSearchParams()
  const set = useCallback((changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    const query = next.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
  }, [])
  return { get: (name: string) => params.get(name) ?? '', set }
}

export function FilterBar({ filters }: { filters: Filter[] }) {
  const t = useTranslations('ui')
  const { get, set } = useQueryFilters()
  return (
    <div role="group" aria-label={t('filters')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {filters.map(({ name, label, options }) => (
        <Select key={name} name={name} label={label} options={options} placeholder={t('all')} value={get(name)} onChange={(e) => set({ [name]: e.target.value })} />
      ))}
    </div>
  )
}
