import type { AdminContent, Kind, OrderedKind, PublicContent, UploadedPhoto } from './content'

export type CareerType = 'full_time' | 'part_time'
export type CareerStatus = 'open' | 'closed'
export type Section = { id: string; nameEn: string; nameAr: string }
export type Location = Section
export type NameInput = Omit<Section, 'id'>

export type CareerInput = {
  titleEn: string; titleAr: string
  skillsEn: string[]; skillsAr: string[]
  qualificationsEn: string[]; qualificationsAr: string[]
  responsibilitiesEn: string[]; responsibilitiesAr: string[]
  type: CareerType; sectionId: string; locationId: string; status: CareerStatus
}
export type Career = CareerInput & { id: string; createdAt: string; section: Section; location: Location }

export type ApplicationInput = {
  /** null for a general application, which then needs a position. */
  careerId: string | null
  position?: string; fullName: string; email: string; phone?: string
  linkedinUrl?: string; coverNote?: string; consent: true; cv: File
}
export type Application = Omit<ApplicationInput, 'cv'> & { id: string; careerTitle: string; cvFileName: string; appliedAt: string }

type Person = { fullName: string; email: string; phone?: string; consent: true }
export const interests = ['trade', 'reclamation', 'investment', 'distribution', 'other'] as const
export const supplyCategories = ['seeds', 'fertilisers', 'irrigation', 'machinery', 'packaging', 'logistics', 'other'] as const
export type EnquiryInput = Person & (
  | { type: 'general'; subject: string; message: string }
  | { type: 'partnership'; company: string; country: string; interest: (typeof interests)[number]; message: string }
  | { type: 'supplier'; company: string; category: (typeof supplyCategories)[number]; website?: string; message: string }
  | { type: 'quote'; company: string; country: string; product: string; quantity?: string; message?: string }
)

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number }

export const apiErrorCodes = ['validation', 'unauthorized', 'not_found', 'career_closed', 'in_use', 'network', 'server', 'storage'] as const
export type ApiErrorCode = (typeof apiErrorCodes)[number]
export class ApiError extends Error {
  constructor(public code: ApiErrorCode, public fields: Record<string, string> = {}) {
    super(code)
    this.name = 'ApiError'
  }
}

/** Filter value for applications that are not tied to a career. */
export const GENERAL = 'general'

export type NamesApi = {
  list(q: { page: number }): Promise<Page<Section>>
  create(input: NameInput): Promise<Section>
  update(id: string, input: NameInput): Promise<Section>
  /** Refused with in_use while a career, open or closed, has it. */
  remove(id: string): Promise<void>
}

export interface Api {
  auth: {
    login(email: string, password: string): Promise<{ email: string }>
    logout(): Promise<void>
    me(): Promise<{ email: string }>
  }
  careers: { list(): Promise<Career[]>; get(id: string): Promise<Career> }
  applications: { submit(input: ApplicationInput): Promise<void> }
  enquiries: { submit(input: EnquiryInput): Promise<void> }
  newsletter: { subscribe(email: string): Promise<void> }
  content: { [K in Kind]: PublicContent<K> }
  admin: {
    careers: {
      list(q: { page: number; search?: string }): Promise<Page<Career>>
      get(id: string): Promise<Career>
      create(input: CareerInput): Promise<Career>
      update(id: string, input: CareerInput): Promise<Career>
      /** Its applications stay, with the title of the career. */
      remove(id: string): Promise<void>
    }
    applications: {
      list(q: { page: number; search?: string; careerId?: string }): Promise<Page<Application>>
      get(id: string): Promise<Application>
      downloadCv(id: string): Promise<Blob>
      /** Also deletes the CV. */
      remove(id: string): Promise<void>
    }
    sections: NamesApi
    locations: NamesApi
    content: { [K in Kind]: AdminContent<K> }
    /** ids: every item of that kind, in the new order. */
    reorder(kind: OrderedKind, ids: string[]): Promise<void>
    photos: { upload(photo: Blob, size: { width: number; height: number }): Promise<UploadedPhoto> }
  }
}

/** Reads every page of a list, for choices such as the section menu. */
export async function allPages<T>(load: (page: number) => Promise<Page<T>>): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; ; page++) {
    const next = await load(page)
    items.push(...next.items)
    if (next.items.length === 0 || items.length >= next.total) return items
  }
}
