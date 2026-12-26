import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...typescript,
  { ignores: ['.next*/**', 'content-raw/**', 'docs/**', 'next-env.d.ts', 'test-results/**', 'playwright-report/**', '.superpowers/**'] },
]
export default config
