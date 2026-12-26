import { expect, it } from 'vitest'
import ar from '../../messages/ar.json'
import en from '../../messages/en.json'

function flatten(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  return Object.entries(value as object).flatMap(([key, child]) => flatten(child, path ? `${path}.${key}` : key))
}
const english = new Map(flatten(en))
const arabic = new Map(flatten(ar))
const slots = (text: string) => [...text.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort()

it('has the same keys in both languages', () => {
  expect([...arabic.keys()].sort()).toEqual([...english.keys()].sort())
})

it('keeps the same placeholders in both languages', () => {
  for (const [key, text] of english) expect([key, new Set(slots(arabic.get(key)!))]).toEqual([key, new Set(slots(text))])
})

it('has no empty text and no untranslated Arabic', () => {
  for (const [key, text] of [...english, ...arabic]) expect(text.trim(), key).not.toBe('')
  for (const [key, text] of arabic) if (!key.startsWith('language.')) expect(text, key).toMatch(/[\u0600-\u06ff]/)
})
