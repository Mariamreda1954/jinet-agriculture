import type { NewsCategory } from '@/content/news'
import type { ProductCategory } from '@/content/products'
import type { Governorate, ProjectStatus } from '@/content/projects'
import type { Fact, L, LList } from '@/content/types'
import type { Page } from './types'

/** What staff edit in the admin besides careers. */
export const kinds = ['projects', 'services', 'products', 'news'] as const
export type Kind = (typeof kinds)[number]
/** News is ordered by date; the others by hand. */
export type OrderedKind = Exclude<Kind, 'news'>

export type State = 'draft' | 'published'
export type SitePhoto = { src: string; width: number; height: number; alt: L }
export type Block = { title: L; text: L }
export type ServiceQuestion = { question: L; answer: L; verified: boolean }

type Base = { title: L; state: State; photo: SitePhoto }
export type NewsInput = Base & { category: NewsCategory; date: Fact<string>; summary: L; body: LList }
export type ProductInput = Base & {
  category: ProductCategory; summary: L; body: LList
  /** 1 to 12. */
  months: number[]
  varieties?: LList; packaging?: LList; markets?: Fact<LList>; photos: SitePhoto[]
}
export type ServiceInput = Base & {
  /** The numbered list on the home and Services pages. Without listTitle it shows the title. */
  listTitle?: L; listText: L
  summary: L; overview: LList; why?: LList; technologies?: LList
  steps: Block[]; benefits: Block[]; questions: ServiceQuestion[]; photos: SitePhoto[]
}
export type ProjectInput = Base & {
  governorate: Governorate; progress: ProjectStatus; serviceIds: string[]
  crops?: L; irrigation?: L; area?: Fact<L>; year?: Fact<number>; jobsCreated?: Fact<number>
  challenge: L; solution: L; result: L
  photos: SitePhoto[]; beforeAfter?: { before: SitePhoto; after: SitePhoto }
}
export type Inputs = { projects: ProjectInput; services: ServiceInput; products: ProductInput; news: NewsInput }

/** slug: the item's address on the website. It never changes. */
type Saved = { id: string; slug: string }
/** Visitors never receive drafts, and a live site never receives facts that Jinet has not confirmed. */
export type Items = {
  projects: ProjectInput & Saved & { services: { slug: string; title: L }[] }
  services: ServiceInput & Saved
  products: ProductInput & Saved
  news: Omit<NewsInput, 'date'> & { date?: Fact<string> } & Saved
}

export type PublicContent<K extends Kind> = { list(): Promise<Items[K][]>; get(slug: string): Promise<Items[K]> }
export type AdminContent<K extends Kind> = {
  list(q: { page: number; search?: string }): Promise<Page<Items[K]>>
  get(id: string): Promise<Items[K]>
  create(input: Inputs[K]): Promise<Items[K]>
  update(id: string, input: Inputs[K]): Promise<Items[K]>
  remove(id: string): Promise<void>
}
/** The start of the address of a photo that only this browser holds. */
export const DEMO_PHOTO = 'demo-photo:'
export type UploadedPhoto = Omit<SitePhoto, 'alt'>

/** The item's address, from its English title. A number is added when it is taken. */
export function makeSlug(title: string, taken: string[], fallback: string) {
  const base = title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-+|-+$/g, '') || fallback
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    if (!taken.includes(slug)) return slug
  }
}
