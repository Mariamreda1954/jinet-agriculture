// A stand-in for the real backend: the public part of openapi/jinet.yaml, filled from openapi/start-data.json.
// The production copy of the site talks to it in the browser tests.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'

const data = JSON.parse(readFileSync(new URL('../openapi/start-data.json', import.meta.url), 'utf8'))
const kinds = ['projects', 'services', 'products', 'news']

/** What visitors may see: no drafts, and no fact that Jinet has not confirmed. */
function forVisitors(item) {
  const shown = Object.entries(item).filter(([, value]) => !(value && value.verified === false))
  const result = Object.fromEntries(shown)
  if (result.questions) result.questions = result.questions.filter(({ verified }) => verified)
  if (result.serviceIds) {
    const named = data.services.filter(({ id, state }) => result.serviceIds.includes(id) && state === 'published')
    result.serviceIds = named.map(({ id }) => id)
    result.services = named.map(({ slug, title }) => ({ slug, title }))
  }
  return result
}

createServer(({ url, method }, response) => {
  const { pathname, searchParams } = new URL(url, 'http://backend')
  const [, kind, slug, more] = pathname.split('/')
  const answer = (status, body) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
  if (pathname === '/') return answer(200, {})
  if (method !== 'GET' || !kinds.includes(kind) || more) return answer(503, { code: 'server', message: 'not part of this stand-in', fields: {} })
  const items = data[kind].filter(({ state }) => state === 'published').map(forVisitors)
  if (slug === undefined) {
    const page = Number(searchParams.get('page') ?? 1)
    return answer(200, { items: items.slice((page - 1) * 20, page * 20), total: items.length, page, pageSize: 20 })
  }
  const item = items.find((entry) => entry.slug === decodeURIComponent(slug))
  return item ? answer(200, item) : answer(404, { code: 'not_found', message: 'not_found', fields: {} })
}).listen(Number(process.argv[2] ?? 3102), '127.0.0.1')
