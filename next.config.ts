import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { readEnv } from './src/lib/env'

// Stops a badly configured build or server before it starts.
readEnv(process.env)

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets the tests build a preview and a production copy side by side.
  distDir: process.env.NEXT_DIST_DIR || '.next',
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
