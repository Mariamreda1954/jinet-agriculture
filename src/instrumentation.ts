import { checkBuild, readEnv } from './lib/env'

/** Runs once when the server starts, before it answers anyone. */
export function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  checkBuild(process.env.BUILT_FOR, readEnv(process.env))
}
