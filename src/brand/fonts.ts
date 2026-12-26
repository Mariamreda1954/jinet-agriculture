import localFont from 'next/font/local'

/**
 * The only place fonts are chosen. These are free stand-ins: when Jinet supplies its licences,
 * replace the files and paths here (Sharp Sans No1, Recoleta, Neufile Grotesk). Nothing else changes.
 */
const headline = localFont({ src: './fonts/plus-jakarta-sans-latin-wght-italic.woff2', weight: '200 800', style: 'italic', variable: '--font-headline-latin' })
const subtitle = localFont({ src: './fonts/fraunces-latin-wght-normal.woff2', weight: '100 900', style: 'normal', variable: '--font-subtitle-latin', preload: false })
const body = localFont({ src: './fonts/public-sans-latin-wght-normal.woff2', weight: '100 900', style: 'normal', variable: '--font-body-latin' })
const arabic = localFont({
  src: [
    { path: './fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-arabic',
  preload: false,
  // The fallback metrics are measured for Latin text and would distort Arabic.
  adjustFontFallback: false,
})

export const fontVariables = [headline, subtitle, body, arabic].map((font) => font.variable).join(' ')
