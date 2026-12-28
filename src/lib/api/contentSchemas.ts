import { newsCategories, type NewsCategory } from '@/content/news'
import { productCategories, type ProductCategory } from '@/content/products'
import { governorates, statuses, type Governorate, type ProjectStatus } from '@/content/projects'
import type { L, LList } from '@/content/types'
import { z } from '../zod'
import type { Inputs, Kind, SitePhoto } from './content'

/** The rules of openapi/jinet.yaml. Messages are translation keys, as in schemas.ts. */
const text = (max: number) => z.string({ error: 'errors.required' }).trim().min(1, 'errors.required').max(max, 'errors.tooLong')
const both = (max: number) => z.object({ en: text(max), ar: text(max) })
const lines = z.array(text(2000)).min(1, 'errors.listRequired').max(30, 'errors.tooMany')
const sameLines = ({ en, ar }: LList) => en.length === ar.length
const differs = { path: ['ar'], message: 'errors.sameLines' }
const bothLines = z.object({ en: lines, ar: lines }).refine(sameLines, differs)
const fact = <T extends z.ZodType>(value: T) => z.object({ value, verified: z.boolean() })
const keys = <T extends string>(labels: Record<T, L>) => z.enum(Object.keys(labels) as [T, ...T[]], 'errors.required')

const photo = z.object({
  // Only this site's own photos, uploaded ones, and those kept in the browser by the demo.
  src: z.string().regex(/^(\/images\/[\w-]+\.(jpg|png|webp)|\/api\/photos\/[\w-]{1,100}|demo-photo:[\w-]{1,100})$/),
  width: z.int().min(1), height: z.int().min(1), alt: both(300),
}, 'errors.photoRequired')
const photos = (max: number) => z.array(photo).max(max, 'errors.tooMany')
const year = z.int('errors.number').min(1980, 'errors.number').max(2100, 'errors.number')
const count = z.int('errors.number').min(0, 'errors.number').max(1_000_000, 'errors.number')
const rows = z.array(z.object({ title: both(120), text: both(1000) })).max(30, 'errors.tooMany')
const base = { title: both(120), state: z.enum(['draft', 'published']), photo }

const news = z.object({ ...base, category: keys<NewsCategory>(newsCategories), date: fact(z.iso.date('errors.required')), summary: both(300), body: bothLines })
const products = z.object({
  ...base, category: keys<ProductCategory>(productCategories), summary: both(300), body: bothLines,
  months: z.array(z.int().min(1).max(12)).min(1, 'errors.listRequired').max(12),
  varieties: bothLines.optional(), packaging: bothLines.optional(), markets: fact(bothLines).optional(), photos: photos(3),
})
const services = z.object({
  ...base, listTitle: both(120).optional(), listText: both(200), summary: both(300),
  overview: bothLines, why: bothLines.optional(), technologies: bothLines.optional(),
  steps: rows, benefits: rows,
  questions: z.array(z.object({ question: both(300), answer: both(2000), verified: z.boolean() })).max(30, 'errors.tooMany'), photos: photos(3),
})
const projects = z.object({
  ...base, governorate: keys<Governorate>(governorates), progress: keys<ProjectStatus>(statuses), serviceIds: z.array(z.string().min(1)).max(100),
  crops: both(200).optional(), irrigation: both(200).optional(), area: fact(both(60)).optional(), year: fact(year).optional(), jobsCreated: fact(count).optional(),
  challenge: both(1000), solution: both(1000), result: both(1000), photos: photos(6),
  beforeAfter: z.object({ before: photo, after: photo }).optional(),
})
export const inputSchemas: { [K in Kind]: z.ZodType<Inputs[K]> } = { projects, services, products, news }

/* The admin forms hold plain text: lists have one item per line, and nothing filled in means left out. */
const typed = z.object({ en: z.string(), ar: z.string() })
type Issues = { addIssue: (issue: { code: 'custom'; path: PropertyKey[]; message: string }) => void }

function pass<T>(schema: z.ZodType<T>, value: unknown, context: Issues, path: PropertyKey[] = []): T {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  for (const issue of result.error.issues) context.addIssue({ code: 'custom', path: [...path, ...issue.path], message: issue.message })
  return z.NEVER
}
const toLines = (value: string) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
const splitUp = ({ en, ar }: L): LList => ({ en: toLines(en), ar: toLines(ar) })

/** Nothing in either language is fine; one language alone is not. */
function whenFilled<T>(value: L, schema: z.ZodType<T>, prepare: (value: L) => unknown, context: Issues, path: PropertyKey[] = []): T | undefined {
  const missing = (['en', 'ar'] as const).filter((language) => !value[language].trim())
  if (missing.length === 2) return undefined
  if (missing.length === 1) {
    context.addIssue({ code: 'custom', path: [...path, missing[0]!], message: 'errors.bothLanguages' })
    return z.NEVER
  }
  return pass(schema, prepare(value), context, path)
}
const same = (value: L): unknown => value
const formLines = typed.transform((value, context) => pass(bothLines, splitUp(value), context))
const maybeLines = typed.transform((value, context) => whenFilled(value, bothLines, splitUp, context))
const maybeBoth = (max: number) => typed.transform((value, context) => whenFilled(value, both(max), same, context))
const maybeFact = <T>(schema: z.ZodType<T>, prepare: (value: L) => unknown) => fact(typed).transform(({ value, verified }, context) => {
  const filled = whenFilled(value, schema, prepare, context, ['value'])
  return filled === undefined ? undefined : { value: filled, verified }
})
const maybeNumber = (schema: z.ZodType<number>) => fact(z.string()).transform(({ value, verified }, context) => {
  const digits = value.trim()
  return digits ? { value: pass(schema, /^\d{1,9}$/.test(digits) ? Number(digits) : Number.NaN, context, ['value']), verified } : undefined
})
const formPhoto = z.custom<SitePhoto | null>().transform((value, context) => pass(photo, value, context))
const beforeAfter = z.object({ before: z.custom<SitePhoto | null>(), after: z.custom<SitePhoto | null>() }).transform(({ before, after }, context) =>
  before || after ? { before: pass(photo, before, context, ['before']), after: pass(photo, after, context, ['after']) } : undefined)

export const formSchemas = {
  news: news.extend({ photo: formPhoto, body: formLines }),
  products: products.extend({ photo: formPhoto, body: formLines, varieties: maybeLines, packaging: maybeLines, markets: maybeFact(bothLines, splitUp) }),
  services: services.extend({ photo: formPhoto, listTitle: maybeBoth(120), overview: formLines, why: maybeLines, technologies: maybeLines }),
  projects: projects.extend({
    photo: formPhoto, crops: maybeBoth(200), irrigation: maybeBoth(200), area: maybeFact(both(60), same),
    year: maybeNumber(year), jobsCreated: maybeNumber(count), beforeAfter,
  }),
}
export type FormValues = { [K in Kind]: z.input<(typeof formSchemas)[K]> }
