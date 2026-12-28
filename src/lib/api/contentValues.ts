import type { Fact, L, LList } from '@/content/types'
import type { Inputs, Items, Kind } from './content'
import type { FormValues } from './contentSchemas'

const none = (): L => ({ en: '', ar: '' })
const text = (value?: L): L => value ?? none()
const joined = (value?: LList): L => (value ? { en: value.en.join('\n'), ar: value.ar.join('\n') } : none())
const number = (value?: Fact<number>) => ({ value: value ? String(value.value) : '', verified: value?.verified ?? false })

const empty: { [K in Kind]: () => FormValues[K] } = {
  news: () => ({ title: none(), state: 'draft', photo: null, category: 'company', date: { value: '', verified: false }, summary: none(), body: none() }),
  products: () => ({
    title: none(), state: 'draft', photo: null, category: 'fruits', summary: none(), body: none(), months: [],
    varieties: none(), packaging: none(), markets: { value: none(), verified: false }, photos: [],
  }),
  services: () => ({
    title: none(), state: 'draft', photo: null, listTitle: none(), listText: none(), summary: none(), overview: none(), why: none(), technologies: none(),
    steps: [], benefits: [], questions: [], photos: [],
  }),
  projects: () => ({
    title: none(), state: 'draft', photo: null, governorate: 'minya', progress: 'ongoing', serviceIds: [], crops: none(), irrigation: none(),
    area: { value: none(), verified: false }, year: number(), jobsCreated: number(), challenge: none(), solution: none(), result: none(),
    photos: [], beforeAfter: { before: null, after: null },
  }),
}
/** A new item. It starts as a draft. */
export const emptyValues = <K extends Kind>(kind: K): FormValues[K] => empty[kind]()

const filled: { [K in Kind]: (item: Inputs[K]) => FormValues[K] } = {
  news: (item) => ({ ...item, body: joined(item.body) }),
  products: (item) => ({
    ...item, body: joined(item.body), varieties: joined(item.varieties), packaging: joined(item.packaging),
    markets: { value: joined(item.markets?.value), verified: item.markets?.verified ?? false },
  }),
  services: (item) => ({ ...item, listTitle: text(item.listTitle), overview: joined(item.overview), why: joined(item.why), technologies: joined(item.technologies) }),
  projects: (item) => ({
    ...item, crops: text(item.crops), irrigation: text(item.irrigation), area: { value: text(item.area?.value), verified: item.area?.verified ?? false },
    year: number(item.year), jobsCreated: number(item.jobsCreated), beforeAfter: item.beforeAfter ?? { before: null, after: null },
  }),
}

/** Leaves out what the backend sets itself. */
export function toInput<K extends Kind>(_kind: K, item: Items[K]): Inputs[K] {
  const input: Record<string, unknown> = { ...item }
  for (const name of ['id', 'slug', 'services']) delete input[name]
  // The admin always receives the date of an article; only visitors may not.
  return input as Inputs[K]
}
/** What the form holds while someone types. */
export const toValues = <K extends Kind>(kind: K, item: Items[K]): FormValues[K] => filled[kind](toInput(kind, item))
