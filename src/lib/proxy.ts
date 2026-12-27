/** Everything in openapi/jinet.yaml, and nothing else. */
const id = '[A-Za-z0-9_-]{1,100}'
const routes: [string, RegExp][] = [
  ['POST', /^\/auth\/(login|logout)$/],
  ['GET', /^\/auth\/me$/],
  ['GET', new RegExp(`^/careers(/${id})?$`)],
  ['POST', /^\/(applications|enquiries|newsletter)$/],
  ['GET POST', /^\/admin\/(careers|sections|locations)$/],
  ['GET PUT', new RegExp(`^/admin/careers/${id}$`)],
  ['PUT', new RegExp(`^/admin/(sections|locations)/${id}$`)],
  ['GET', new RegExp(`^/admin/applications(/${id}(/cv)?)?$`)],
]
const MAX_BYTES = 6 * 1024 * 1024
const safeHeaders = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }

type Settings = { backendUrl: string; siteUrl: string }

const fail = (status: number, code: string, fields: Record<string, string> = {}) =>
  Response.json({ code, message: code, fields }, { status, headers: safeHeaders })

/** Reads the body, but gives up as soon as it passes the limit. */
async function readBody(request: Request): Promise<ArrayBuffer | 'too large'> {
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return 'too large'
  if (!request.body) return new ArrayBuffer(0)
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength
    if (size > MAX_BYTES) return 'too large'
    chunks.push(chunk)
  }
  const body = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    body.set(chunk, at)
    at += chunk.byteLength
  }
  return body.buffer
}

/** The backend's error text may hold private details, so only its code and field names go on. */
async function cleanError(response: Response) {
  const body = (await response.json().catch(() => null)) as { code?: unknown; fields?: unknown } | null
  if (response.status >= 500 || typeof body?.code !== 'string' || !/^[a-z_]{1,40}$/.test(body.code)) return fail(response.status, 'server')
  const fields = Object.entries(body.fields && typeof body.fields === 'object' ? body.fields : {})
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  return fail(response.status, body.code, Object.fromEntries(fields))
}

/** Forwards one browser request to the backend, so that both share this site's domain. */
export async function forward(request: Request, { backendUrl, siteUrl }: Settings): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname.replace(/^\/api/, '')
  const { method } = request
  if (!routes.some(([methods, pattern]) => methods.split(' ').includes(method) && pattern.test(path))) return fail(404, 'not_found')

  const headers = new Headers({ accept: 'application/json' })
  for (const name of ['cookie', 'content-type', 'x-forwarded-for']) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  let body: ArrayBuffer | undefined
  if (method !== 'GET') {
    const sameSite = request.headers.get('origin') === new URL(siteUrl).origin
    if (!sameSite || request.headers.get('x-requested-with') !== 'jinet-web') return fail(403, 'server')
    const read = await readBody(request)
    if (read === 'too large') return fail(413, 'validation')
    body = read
  }

  // The limit is for the backend to answer. A CV may then take longer to arrive on a slow connection.
  const isFile = path.endsWith('/cv')
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 30_000)
  let response: Response
  try {
    response = await fetch(`${backendUrl.replace(/\/+$/, '')}${path}${url.search}`, {
      method, headers, body, redirect: 'manual', cache: 'no-store', signal: abort.signal,
    })
  } catch {
    clearTimeout(timer)
    return fail(502, 'server')
  }
  if (isFile && response.ok) clearTimeout(timer)

  const result = await toBrowser(response, isFile)
  for (const cookie of response.headers.getSetCookie()) {
    // Without a Domain the cookie belongs to this site only, and the backend's name stays private.
    result.headers.append('set-cookie', cookie.replace(/;\s*domain=[^;]*/i, ''))
  }
  return result
}

async function toBrowser(response: Response, isFile: boolean): Promise<Response> {
  if (response.status >= 400) return cleanError(response)
  if (response.status === 204) return new Response(null, { status: 204, headers: safeHeaders })
  if (!response.ok) return fail(502, 'server')
  if (isFile) {
    const name = response.headers.get('content-disposition')
    return new Response(response.body, {
      headers: { ...safeHeaders, 'content-type': 'application/octet-stream', 'content-disposition': name?.startsWith('attachment') ? name : 'attachment' },
    })
  }
  if (!response.headers.get('content-type')?.includes('json')) return fail(502, 'server')
  return new Response(response.body, { status: response.status, headers: { ...safeHeaders, 'content-type': 'application/json' } })
}
