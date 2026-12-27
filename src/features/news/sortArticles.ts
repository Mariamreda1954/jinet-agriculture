import type { Article } from '@/content/news'
import type { SiteEnv } from '@/lib/env'
import { visibleFact } from '@/lib/facts'

/** Newest first. If any date is hidden, the file order stays. */
export function sortArticles(articles: Article[], siteEnv: SiteEnv): Article[] {
  if (articles.some(({ date }) => !visibleFact(date, siteEnv))) return articles
  return articles.toSorted((a, b) => b.date.value.localeCompare(a.date.value))
}
