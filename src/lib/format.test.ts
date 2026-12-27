import { expect, test } from 'vitest'
import { formatList, formatMoment, inLanguage, monthName } from './format'

test('moments are shown in Cairo time, so a late application keeps its local day', () => {
  expect(formatMoment('2026-12-20T22:30:00.000Z')).toBe('21 Dec 2026, 00:30')
  expect(formatMoment('2026-07-01T10:05:00.000Z')).toBe('1 Jul 2026, 13:05')
})

test('names months and joins lists in both languages', () => {
  expect(formatList([1, 2, 12].map((m) => monthName(m, 'en')), 'en')).toBe('January, February and December')
  expect(formatList([4, 5].map((m) => monthName(m, 'ar')), 'ar')).toBe('أبريل ومايو')
  expect(inLanguage({ fruits: { en: 'Fruits', ar: 'فواكه' } }, 'ar')).toEqual({ fruits: 'فواكه' })
})
