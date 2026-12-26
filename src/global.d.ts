import type en from '../messages/en.json'
import type { routing } from './i18n/routing'

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof en
    Locale: (typeof routing.locales)[number]
  }
}
