import { expect, it } from 'vitest'
import type { Article } from '@/content/news'
import { sortArticles } from './sortArticles'

const article = (slug: string, date: string, verified: boolean) => ({ slug, date: { value: date, verified } }) as Article
const slugs = (list: Article[]) => list.map((a) => a.slug)

it('puts the newest first', () => {
  expect(slugs(sortArticles([article('old', '2026-01-01', true), article('new', '2026-02-01', true)], 'production'))).toEqual(['new', 'old'])
})

it('keeps the file order when a date is hidden, so the order gives nothing away', () => {
  const list = [article('old', '2026-01-01', false), article('new', '2026-02-01', true)]
  expect(slugs(sortArticles(list, 'production'))).toEqual(['old', 'new'])
  expect(slugs(sortArticles(list, 'preview'))).toEqual(['new', 'old'])
})
