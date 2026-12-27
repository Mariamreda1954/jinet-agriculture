import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

/** Everything but the admin, the API and real files. Other addresses with a dot get the normal "not found" page. */
export const config = { matcher: ['/((?!(?:api|admin|_next|_vercel|images|sample)(?:/|$)|share-(?:en|ar)\\.png$|robots\\.txt$|sitemap\\.xml$|icon\\.svg$|favicon\\.ico$).*)'] }
