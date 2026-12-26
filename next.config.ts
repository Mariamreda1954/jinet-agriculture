import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { readEnv } from './src/lib/env'

// Stops a badly configured build or server before it starts.
readEnv(process.env)

const nextConfig: NextConfig = { poweredByHeader: false }

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
