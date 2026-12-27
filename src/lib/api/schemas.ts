import { z } from '../zod'
import { interests, supplyCategories } from './types'

/** Messages are translation keys, so each page shows them in its own language. */
const required = z.string({ error: 'errors.required' }).trim().min(1, 'errors.required').max(200, 'errors.tooLong')
const longText = z.string({ error: 'errors.required' }).trim().min(1, 'errors.required').max(5000, 'errors.tooLong')
const blank = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value)
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blank, schema.optional())
const email = z.string({ error: 'errors.email' }).trim().max(200, 'errors.tooLong').pipe(z.email('errors.email'))
const consent = z.literal(true, { error: 'errors.consent' })

/** Arabic and Persian digits become 0 to 9; spaces and punctuation go. */
const standardPhone = (value: string) =>
  value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[\s().\-\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
const phone = z.string().transform(standardPhone).pipe(z.string().regex(/^\+?\d{7,15}$/, 'errors.phone'))

function link(message: string, allowed: (url: URL) => boolean = () => true) {
  return z.string().trim().max(500, 'errors.tooLong').transform((value, context) => {
    const full = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
    const url = URL.canParse(full) ? new URL(full) : null
    if (url && /^https?:$/.test(url.protocol) && url.hostname.includes('.') && !url.username && allowed(url)) return full
    context.addIssue({ code: 'custom', message })
    return z.NEVER
  })
}
const linkedin = link('errors.linkedin', ({ hostname }) => hostname === 'linkedin.com' || hostname.endsWith('.linkedin.com'))

export const CV_MAX_BYTES = 5 * 1024 * 1024
/** A file input holds a list; only its first file counts. */
const firstFile = (value: unknown) =>
  typeof value === 'object' && value !== null && 'item' in value && 'length' in value ? (value as FileList)[0] : value
const cv = z.preprocess(firstFile, z.custom<File>((value) => value instanceof File, 'errors.cvRequired').superRefine((file, context) => {
  if (!(file instanceof File)) return
  const message =
    !/\.(pdf|docx?)$/i.test(file.name) ? 'errors.cvType'
    : file.size === 0 ? 'errors.cvEmpty'
    : file.size > CV_MAX_BYTES ? 'errors.cvTooLarge'
    : null
  if (message) context.addIssue({ code: 'custom', message })
}))

export const applicationSchema = z.object({
  careerId: z.string().nullable(),
  position: optional(z.string().trim().max(200, 'errors.tooLong')),
  fullName: required,
  email,
  phone: optional(phone),
  linkedinUrl: optional(linkedin),
  coverNote: optional(z.string().trim().max(5000, 'errors.tooLong')),
  consent,
  cv,
}).check(z.refine((value) => value.careerId !== null || Boolean(value.position), {
  path: ['position'],
  message: 'errors.required',
  // Report a missing position together with the other mistakes, not after them.
  when: ({ value }) => typeof value === 'object' && value !== null && 'careerId' in value,
}))

const person = { fullName: required, email, phone: optional(phone), consent }
const company = { company: required }
export const generalEnquirySchema = z.object({ type: z.literal('general'), ...person, subject: required, message: longText })
export const enquirySchema = z.discriminatedUnion('type', [
  generalEnquirySchema,
  z.object({ type: z.literal('partnership'), ...person, ...company, country: required, interest: z.enum(interests, 'errors.required'), message: longText }),
  z.object({ type: z.literal('supplier'), ...person, ...company, category: z.enum(supplyCategories, 'errors.required'), website: optional(link('errors.website')), message: longText }),
  z.object({ type: z.literal('quote'), ...person, ...company, country: required, product: required, quantity: optional(z.string().trim().max(200, 'errors.tooLong')), message: optional(z.string().trim().max(5000, 'errors.tooLong')) }),
])

export const newsletterSchema = z.object({ email })
export const nameSchema = z.object({ nameEn: required, nameAr: required })

const lines = z.array(z.string()).transform((list) => list.map((line) => line.trim()).filter(Boolean)).pipe(z.array(z.string()).min(1, 'errors.listRequired'))
export const careerSchema = z.object({
  titleEn: required, titleAr: required,
  skillsEn: lines, skillsAr: lines,
  qualificationsEn: lines, qualificationsAr: lines,
  responsibilitiesEn: lines, responsibilitiesAr: lines,
  type: z.enum(['full_time', 'part_time'], 'errors.required'),
  sectionId: required, locationId: required,
  status: z.enum(['open', 'closed'], 'errors.required'),
})

export const loginSchema = z.object({ email, password: z.string().min(1, 'errors.required').max(200, 'errors.tooLong') })

/** The admin form, where each list is a text box with one item per line. */
const textLines = z.string().transform((text) => text.split(/\r?\n/)).pipe(lines)
export const careerFormSchema = careerSchema.extend({
  skillsEn: textLines, skillsAr: textLines,
  qualificationsEn: textLines, qualificationsAr: textLines,
  responsibilitiesEn: textLines, responsibilitiesAr: textLines,
})
