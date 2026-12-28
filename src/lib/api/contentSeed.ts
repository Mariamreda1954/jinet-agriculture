import { images, type ImageName } from '@/content/images'
import { articles } from '@/content/news'
import { chain } from '@/content/pages'
import { products } from '@/content/products'
import { projects } from '@/content/projects'
import { services } from '@/content/services'
import type { Inputs, Kind, SitePhoto } from './content'

export type StoredContent = { [K in Kind]: (Inputs[K] & { id: string; slug: string })[] }

const photo = (name: ImageName): SitePhoto => {
  const { src, width, height, alt } = images[name]
  return { src, width, height, alt }
}

/** The content the site opened with. From then on it is edited in the admin, not in these files. */
export const contentSeed = (): StoredContent => structuredClone({
  // Examples with unconfirmed facts, so Jinet checks and publishes each one.
  projects: projects.map(({ slug, title, governorate, status, serviceSlugs, crops, irrigation, area, year, jobsCreated, challenge, solution, result, images: [first, ...others], beforeAfter }) => ({
    id: slug, slug, title, state: 'draft' as const, photo: photo(first!), governorate, progress: status, serviceIds: serviceSlugs, crops, irrigation, area, year, jobsCreated,
    challenge, solution, result, photos: others.slice(0, 6).map(photo), beforeAfter: beforeAfter && { before: photo(beforeAfter.before), after: photo(beforeAfter.after) },
  })),
  services: services.map(({ slug, title, summary, overview, why, steps, technologies, benefits, faq, claims = [], image, gallery }) => {
    const step = chain.find((item) => item.slug === slug)!
    return {
      id: slug, slug, title, state: 'published' as const, photo: photo(image), listTitle: step.title, listText: step.text, summary, overview, why, technologies, steps, benefits,
      questions: [...faq.map((item) => ({ ...item, verified: true })), ...claims.map(({ value, verified }) => ({ ...value, verified }))],
      photos: gallery.filter((name) => name !== image).slice(0, 3).map(photo),
    }
  }),
  products: products.map(({ slug, title, category, summary, body, months, varieties, packaging, markets, image, gallery }) => ({
    id: slug, slug, title, state: 'published' as const, photo: photo(image), category, summary, body, months, varieties, packaging, markets, photos: gallery.slice(0, 3).map(photo),
  })),
  news: articles.map(({ slug, title, category, date, summary, body, image }) => ({ id: slug, slug, title, state: 'published' as const, photo: photo(image), category, date, summary, body })),
})
