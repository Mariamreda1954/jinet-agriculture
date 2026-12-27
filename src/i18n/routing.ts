import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always',
  localeDetection: false,
  // Each page names its other language itself (see lib/seo.ts).
  alternateLinks: false,
})
