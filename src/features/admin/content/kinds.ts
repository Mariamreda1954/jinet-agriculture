import type { Kind } from '@/lib/api'

/** The words of the admin for each kind of content. */
export const words: Record<Kind, { title: string; one: string }> = {
  projects: { title: 'Projects', one: 'project' },
  services: { title: 'Services', one: 'service' },
  products: { title: 'Products', one: 'product' },
  news: { title: 'News', one: 'article' },
}
export const isKind = (value: string): value is Kind => Object.hasOwn(words, value)
export const english = (labels: Record<string, { en: string }>) => Object.entries(labels).map(([value, { en }]) => ({ value, label: en }))
