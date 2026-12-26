import { describe, expect, it } from 'vitest'
import { applicationSchema, careerSchema, enquirySchema, nameSchema } from './schemas'

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name)
const application = { careerId: 'c1', fullName: 'Mona Sample', email: 'mona@example.com', consent: true, cv: file('cv.pdf') }

/** Field name to message key, as the forms show them. */
function errors(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]))
}
const apply = (changes: object) => applicationSchema.safeParse({ ...application, ...changes })

describe('CV file', () => {
  it.each(['CV.PDF', 'cv.doc', 'cv.docx', 'my.cv.final.Docx'])('accepts %s', (name) => {
    expect(apply({ cv: file(name) }).success).toBe(true)
  })
  it.each([
    ['a program', file('cv.exe'), 'errors.cvType'],
    ['a disguised program', file('cv.pdf.exe'), 'errors.cvType'],
    ['an empty file', file('cv.pdf', 0), 'errors.cvEmpty'],
    ['one byte over 5 MB', file('cv.pdf', 5 * 1024 * 1024 + 1), 'errors.cvTooLarge'],
    ['no file', undefined, 'errors.cvRequired'],
  ])('refuses %s', (_, cv, message) => {
    expect(errors(apply({ cv }))).toEqual({ cv: message })
  })
  it('accepts exactly 5 MB', () => {
    expect(apply({ cv: file('cv.pdf', 5 * 1024 * 1024) }).success).toBe(true)
  })
})

describe('application', () => {
  it('turns Arabic digits into standard ones', () => {
    expect(apply({ phone: '٠١٠٠٠٠٠٠٠٠٠' }).data?.phone).toBe('01000000000')
    expect(apply({ phone: '+20 (100) 000-0000' }).data?.phone).toBe('+201000000000')
  })
  it('refuses a phone number that is not one', () => {
    expect(errors(apply({ phone: 'call me' }))).toEqual({ phone: 'errors.phone' })
  })
  it('completes a LinkedIn link and refuses anything else', () => {
    expect(apply({ linkedinUrl: 'linkedin.com/in/x' }).data?.linkedinUrl).toBe('https://linkedin.com/in/x')
    expect(apply({ linkedinUrl: 'https://eg.linkedin.com/in/x' }).success).toBe(true)
    for (const linkedinUrl of ['javascript:alert(1)', 'https://evil.test/linkedin.com', 'https://linkedin.com.evil.test', 'https://a@evil.test']) {
      expect(errors(apply({ linkedinUrl })), linkedinUrl).toEqual({ linkedinUrl: 'errors.linkedin' })
    }
  })
  it('treats blank optional fields as not given', () => {
    const { data } = apply({ phone: ' ', linkedinUrl: '', coverNote: '  ' })
    expect([data?.phone, data?.linkedinUrl, data?.coverNote]).toEqual([undefined, undefined, undefined])
  })
  it('needs a position for a general application only', () => {
    expect(errors(apply({ careerId: null, position: ' ' }))).toEqual({ position: 'errors.required' })
    expect(apply({ careerId: null, position: 'Agronomist' }).success).toBe(true)
  })
  it('needs consent, a name and a real email', () => {
    expect(errors(apply({ consent: false, fullName: ' ', email: 'mona@' }))).toEqual({
      consent: 'errors.consent', fullName: 'errors.required', email: 'errors.email',
    })
  })
})

describe('career', () => {
  const career = {
    titleEn: 'Agronomist', titleAr: 'مهندس زراعي', skillsEn: ['Soil'], skillsAr: ['التربة'],
    qualificationsEn: ['BSc'], qualificationsAr: ['بكالوريوس'], responsibilitiesEn: ['Plan'], responsibilitiesAr: ['التخطيط'],
    type: 'full_time', sectionId: 's', locationId: 'l', status: 'open',
  }
  it('needs the Arabic title', () => {
    expect(errors(careerSchema.safeParse({ ...career, titleAr: '  ' }))).toEqual({ titleAr: 'errors.required' })
  })
  it('drops blank lines, and refuses a list with nothing else', () => {
    expect(careerSchema.safeParse({ ...career, skillsEn: [' Soil ', '', ' '] }).data?.skillsEn).toEqual(['Soil'])
    expect(errors(careerSchema.safeParse({ ...career, skillsEn: ['', ' '] }))).toEqual({ skillsEn: 'errors.listRequired' })
  })
  it('needs both names for a section', () => {
    expect(errors(nameSchema.safeParse({ nameEn: 'Agronomy', nameAr: '' }))).toEqual({ nameAr: 'errors.required' })
  })
})

describe('enquiry', () => {
  const person = { fullName: 'Mona Sample', email: 'mona@example.com', consent: true }
  it.each([
    ['general', { subject: 'Hi', message: 'Hello' }, ['subject', 'message']],
    ['partnership', { company: 'A', country: 'Egypt', interest: 'investment', message: 'Hello' }, ['company', 'country', 'interest', 'message']],
    ['supplier', { company: 'A', category: 'machinery', message: 'Hello' }, ['company', 'category', 'message']],
    ['quote', { company: 'A', country: 'Egypt', product: 'tomatoes' }, ['company', 'country', 'product']],
  ])('%s needs its own fields', (type, extra, required) => {
    expect(enquirySchema.safeParse({ type, ...person, ...extra }).success).toBe(true)
    const blank = Object.fromEntries(required.map((name) => [name, '']))
    expect(Object.keys(errors(enquirySchema.safeParse({ type, ...person, ...blank }))).sort()).toEqual([...required].sort())
  })
  it('refuses a dangerous website address', () => {
    const supplier = { type: 'supplier', ...person, company: 'A', category: 'machinery', message: 'Hello' }
    expect(errors(enquirySchema.safeParse({ ...supplier, website: 'javascript:alert(1)' }))).toEqual({ website: 'errors.website' })
    expect(enquirySchema.safeParse({ ...supplier, website: 'example.com' }).data).toMatchObject({ website: 'https://example.com' })
  })
})
