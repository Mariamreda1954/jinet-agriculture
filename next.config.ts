import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { readEnv } from './src/lib/env'
import { movedPages } from './src/lib/movedPages'
import { securityHeaders } from './src/lib/securityHeaders'

// Stops a badly configured build or server before it starts.
const { siteUrl } = readEnv(process.env)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets the tests build a preview and a production copy side by side.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  headers: async () => [{ source: '/:path*', headers: securityHeaders({ siteUrl, dev: process.env.NODE_ENV === 'development' }) }],
  redirects: async () => movedPages,
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
