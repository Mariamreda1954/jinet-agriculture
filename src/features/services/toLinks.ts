import type { Items } from '@/lib/api'

export type ServiceLink = Pick<Items['services'], 'slug' | 'title' | 'listTitle' | 'listText'>

/** Only what menus and lists need, so the long service texts stay out of the browser's download. */
export const toLinks = (services: Items['services'][]): ServiceLink[] => services.map(({ slug, title, listTitle, listText }) => ({ slug, title, listTitle, listText }))
