import { getApi } from '@/lib/api'
import { useFresh } from '@/lib/useFresh'
import { toLinks, type ServiceLink } from './toLinks'

/** The published services, for the menu and the numbered lists. */
export const useServiceLinks = (initial: ServiceLink[] | null) => useFresh(initial, async () => toLinks(await getApi().content.services.list()))
