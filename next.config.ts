import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { buildStamp, readEnv } from './src/lib/env'
import { movedPages } from './src/lib/movedPages'
import { securityHeaders } from './src/lib/securityHeaders'

// Stops a badly configured build or server before it starts.
const env = readEnv(process.env)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets the tests build a preview and a production copy side by side.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Written into the built files and compared when the server starts (src/instrumentation.ts).
  env: { BUILT_FOR: buildStamp(env) },
  headers: async () => [{ source: '/:path*', headers: securityHeaders({ siteUrl: env.siteUrl, dev: process.env.NODE_ENV === 'development' }) }],
  // The demo's login and starting content, with drafts and unconfirmed facts, must not reach a live site's visitors.
  turbopack: env.mode === 'live' ? { resolveAlias: { '@/lib/api/demo': './src/lib/api/demoOff.ts' } } : {},
  redirects: async () => movedPages,
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
