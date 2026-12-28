import { expect, it } from 'vitest'
import { kinds } from './content'
import { inputSchemas } from './contentSchemas'
import { contentSeed } from './contentSeed'

const seed = contentSeed()

it('moves today’s content in, with the example projects as drafts', () => {
  expect(kinds.map((kind) => [kind, seed[kind].length, [...new Set(seed[kind].map((item) => item.state))]])).toEqual([
    ['projects', 6, ['draft']], ['services', 6, ['published']], ['products', 9, ['published']], ['news', 4, ['published']],
  ])
})

it.each(kinds)('gives only %s that pass the rules', (kind) => {
  for (const item of seed[kind]) expect(inputSchemas[kind].safeParse(item).error?.issues ?? [], item.slug).toEqual([])
})

it('keeps the wording of the numbered list, the photos on show and the unconfirmed claims', () => {
  const land = seed.services[0]!
  expect([land.slug, land.title.en, land.listTitle?.en]).toEqual(['land-reclamation', 'Land Reclamation', 'Land reclamation'])
  expect(land.listText.en).toBe('Transforming underutilized land into fertile areas ready for farming.')
  for (const { photo, photos } of seed.services) expect(photos.map(({ src }) => src)).not.toContain(photo.src)
  expect(seed.services.flatMap(({ questions }) => questions.filter(({ verified }) => !verified))).toHaveLength(3)
  expect(seed.projects[0]).toMatchObject({ area: { verified: false }, year: { value: 2021, verified: false }, serviceIds: ['land-reclamation', 'irrigation-development'] })
  expect(seed.projects[0]!.photos).toHaveLength(4)
})

// The backend developer fills the database from this file. Update it with: npm test -- -u
it('is written out for the backend', async () => {
  await expect(`${JSON.stringify(seed, null, 2)}\n`).toMatchFileSnapshot('../../../openapi/start-data.json')
})
