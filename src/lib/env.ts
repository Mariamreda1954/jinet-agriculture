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
  // Every form is refused unless this matches the address in the visitor's browser, so a guess would break them all.
  if (siteEnv === 'production' && mode === 'live' && backendUrl) {
    if (!source.SITE_URL) throw new Error('A production site needs SITE_URL, its public address.')
    if (!/^https:\/\/|^http:\/\/localhost(:|$)/.test(siteUrl)) throw new Error('SITE_URL must start with https:// on a production site.')
  }
  if (mode === 'live' && !backendUrl) throw new Error('Live data needs BACKEND_URL.')
  return { mode, siteEnv, siteUrl, backendUrl }
}

/** The settings that end up inside the built files. The address counts only on the public site; a preview may run anywhere. */
export const buildStamp = ({ mode, siteEnv, siteUrl }: Env) => [mode, siteEnv, siteEnv === 'production' ? siteUrl : 'any address'].join(', ')

/** Stops, for example, a demo build from being started as the public site: its forms would send nothing. */
export function checkBuild(stamp: string | undefined, env: Env) {
  if (stamp !== buildStamp(env)) throw new Error(`These files were built for "${stamp}", but the settings now say "${buildStamp(env)}". Build the site again.`)
}
