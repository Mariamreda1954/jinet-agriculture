import { readEnv } from '@/lib/env'
import { forward } from '@/lib/proxy'

export const dynamic = 'force-dynamic'

async function handle(request: Request) {
  const { mode, backendUrl, siteUrl } = readEnv(process.env)
  if (mode === 'sample' || !backendUrl) return Response.json({ code: 'not_found', message: 'not_found', fields: {} }, { status: 404 })
  return forward(request, { backendUrl, siteUrl })
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE }
