import type { Locale } from '@/content/types'
import type { Career } from '@/lib/api'

/** A career in the page's language. */
export function careerText(career: Career, locale: Locale) {
  const ar = locale === 'ar'
  return {
    title: ar ? career.titleAr : career.titleEn,
    section: ar ? career.section.nameAr : career.section.nameEn,
    location: ar ? career.location.nameAr : career.location.nameEn,
    responsibilities: ar ? career.responsibilitiesAr : career.responsibilitiesEn,
    skills: ar ? career.skillsAr : career.skillsEn,
    qualifications: ar ? career.qualificationsAr : career.qualificationsEn,
  }
}
