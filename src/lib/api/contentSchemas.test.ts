import { describe, expect, it } from 'vitest'
import { kinds, type Kind } from './content'
import { formSchemas } from './contentSchemas'
import { contentSeed } from './contentSeed'
import { emptyValues, toInput, toValues } from './contentValues'

const seed = contentSeed()
/** The problems of a form as { 'title.en': 'errors.required' }. */
const problems = (kind: Kind, values: unknown) =>
  Object.fromEntries((formSchemas[kind].safeParse(values).error?.issues ?? []).map(({ path, message }) => [path.join('.'), message]))
const project = () => structuredClone(toValues('projects', { ...seed.projects[0]!, services: [] }))
const service = () => structuredClone(toValues('services', seed.services[0]!))
const product = () => structuredClone(toValues('products', seed.products[0]!))
const news = () => structuredClone(toValues('news', seed.news[0]!))

it.each(kinds)('opening and saving %s changes nothing', (kind) => {
  for (const item of seed[kind]) expect(formSchemas[kind].parse(toValues(kind, item as never)), item.slug).toEqual(toInput(kind, item as never))
})

it.each(kinds)('an empty form for %s explains what is missing in both languages', (kind) => {
  const found = problems(kind, emptyValues(kind))
  expect(found).toMatchObject({ 'title.en': 'errors.required', 'title.ar': 'errors.required', photo: 'errors.photoRequired' })
  expect(emptyValues(kind).state).toBe('draft')
})

describe('limits', () => {
  const long = (length: number) => 'a'.repeat(length)
  it.each([
    ['title.en', 120], ['crops.en', 200], ['area.value.ar', 60], ['challenge.en', 1000],
  ])('project %s takes %i characters', (path, max) => {
    const values = project() as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
    const keys = path.split('.')
    const parent = keys.slice(0, -1).reduce((value, key) => value[key], values)
    parent[keys.at(-1)!] = long(max)
    expect(problems('projects', values)).toEqual({})
    parent[keys.at(-1)!] = long(max + 1)
    expect(problems('projects', values)).toEqual({ [path]: 'errors.tooLong' })
  })
  it('years are 1980 to 2100, and numbers are digits', () => {
    for (const [value, ok] of [['1980', true], ['2100', true], ['1979', false], ['2101', false], ['about 2020', false]] as const) {
      expect(problems('projects', { ...project(), year: { value, verified: true } }), value).toEqual(ok ? {} : { 'year.value': 'errors.number' })
    }
  })
  it('counts photos and lines', () => {
    const { photo } = seed.products[0]!
    expect(problems('products', { ...product(), photos: Array(4).fill(photo) })).toEqual({ photos: 'errors.tooMany' })
    expect(problems('projects', { ...project(), photos: Array(7).fill(photo) })).toEqual({ photos: 'errors.tooMany' })
    const text = Array(31).fill('x').join('\n')
    expect(problems('news', { ...news(), body: { en: text, ar: text } })).toMatchObject({ 'body.en': 'errors.tooMany' })
  })
  it('a product needs a month', () => expect(problems('products', { ...product(), months: [] })).toEqual({ months: 'errors.listRequired' }))
  it('refuses a photo address outside the site', () => {
    const { photo } = seed.news[0]!
    for (const src of ['https://evil.test/a.jpg', '//evil.test/a.jpg', '/images/../secret', 'javascript:alert(1)']) expect(formSchemas.news.safeParse({ ...news(), photo: { ...photo, src } }).success, src).toBe(false)
  })
})

describe('two languages', () => {
  it('needs as many lines in Arabic as in English', () => {
    expect(problems('news', { ...news(), body: { en: 'one\n\ntwo', ar: 'واحد' } })).toEqual({ 'body.ar': 'errors.sameLines' })
    expect(problems('news', { ...news(), body: { en: 'one\n\n  two ', ar: 'واحد\nاثنان' } })).toEqual({})
  })
  it('an optional part is left out, or needed in both', () => {
    const empty = { en: ' ', ar: '' }
    const saved = formSchemas.products.parse({ ...product(), varieties: empty, packaging: empty, markets: { value: empty, verified: true } })
    expect([saved.varieties, saved.packaging, saved.markets]).toEqual([undefined, undefined, undefined])
    expect(problems('products', { ...product(), varieties: { en: 'Navel', ar: '' } })).toEqual({ 'varieties.ar': 'errors.bothLanguages' })
    expect(problems('projects', { ...project(), area: { value: { en: '', ar: 'فدان' }, verified: false } })).toEqual({ 'area.value.en': 'errors.bothLanguages' })
  })
  it('checks every row', () => {
    const values = service()
    values.steps.push({ title: { en: 'New', ar: '' }, text: { en: 'x', ar: 'س' } })
    expect(problems('services', values)).toEqual({ [`steps.${values.steps.length - 1}.title.ar`]: 'errors.required' })
  })
})

it('before and after photos come together', () => {
  const { photo } = seed.projects[0]!
  expect(problems('projects', { ...project(), beforeAfter: { before: photo, after: null } })).toEqual({ 'beforeAfter.after': 'errors.photoRequired' })
  expect(formSchemas.projects.parse({ ...project(), beforeAfter: { before: null, after: null } }).beforeAfter).toBeUndefined()
})
