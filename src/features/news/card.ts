import type { Items } from '@/lib/api'

/** What a card shows. The full text stays on the server, because the list would send it for every article. */
export type ArticleSummary = Pick<Items['news'], 'slug' | 'title' | 'summary' | 'category' | 'date' | 'photo'>

export const toCard = ({ slug, title, summary, category, date, photo }: Items['news']): ArticleSummary => ({ slug, title, summary, category, photo, ...(date && { date }) })
