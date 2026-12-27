import type { z } from '@/lib/zod'
import type { Career, CareerInput } from '@/lib/api'
import type { careerFormSchema } from '@/lib/api/schemas'

export const careerTypes = { full_time: 'Full time', part_time: 'Part time' } as const

/** What the form holds while someone types: lists are plain text, one item per line. */
export type CareerValues = z.input<typeof careerFormSchema>

export const emptyCareer: CareerValues = {
  titleEn: '', titleAr: '', skillsEn: '', skillsAr: '', qualificationsEn: '', qualificationsAr: '',
  responsibilitiesEn: '', responsibilitiesAr: '', type: 'full_time', sectionId: '', locationId: '', status: 'open',
}

/** Leaves out what the backend sets itself. */
export const toInput = (c: Career): CareerInput => ({
  titleEn: c.titleEn, titleAr: c.titleAr, skillsEn: c.skillsEn, skillsAr: c.skillsAr,
  qualificationsEn: c.qualificationsEn, qualificationsAr: c.qualificationsAr,
  responsibilitiesEn: c.responsibilitiesEn, responsibilitiesAr: c.responsibilitiesAr,
  type: c.type, sectionId: c.sectionId, locationId: c.locationId, status: c.status,
})

export const toValues = (c: Career): CareerValues => ({
  ...toInput(c),
  skillsEn: c.skillsEn.join('\n'), skillsAr: c.skillsAr.join('\n'),
  qualificationsEn: c.qualificationsEn.join('\n'), qualificationsAr: c.qualificationsAr.join('\n'),
  responsibilitiesEn: c.responsibilitiesEn.join('\n'), responsibilitiesAr: c.responsibilitiesAr.join('\n'),
})
