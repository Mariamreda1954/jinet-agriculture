export type SiteEnv = 'preview' | 'production'
export type DataMode = 'sample' | 'live'
export type Env = { mode: DataMode; siteEnv: SiteEnv; siteUrl: string; backendUrl?: string }

function choice<T extends string>(name: string, value: string | undefined, allowed: readonly [T, ...T[]]): T {
  if (!value) return allowed[0]
  const match = allowed.find((option) => option === value)
  if (!match) throw new Error(`${name} must be one of: ${allowed.join(', ')}. Got "${value}".`)
  return match
}

/** Reads and checks the site settings. Throws rather than letting a half-configured site go public. */
export function readEnv(source: Record<string, string | undefined>): Env {
  const mode = choice('NEXT_PUBLIC_DATA_MODE', source.NEXT_PUBLIC_DATA_MODE, ['sample', 'live'])
  const siteEnv = choice('SITE_ENV', source.SITE_ENV, ['preview', 'production'])
  const siteUrl = (source.SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
  const backendUrl = source.BACKEND_URL?.replace(/\/+$/, '') || undefined

  if (siteEnv === 'production' && mode === 'sample') {
    throw new Error('A production site cannot run on sample data. Set NEXT_PUBLIC_DATA_MODE=live.')
  }
  if (mode === 'live' && !backendUrl) throw new Error('Live data needs BACKEND_URL.')
  return { mode, siteEnv, siteUrl, backendUrl }
}
