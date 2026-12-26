export type Locale = 'en' | 'ar'
export type L = { en: string; ar: string }
export type LList = { en: string[]; ar: string[] }
/** A claim that Jinet must confirm. Unverified facts never reach the production site. */
export type Fact<T> = { value: T; verified: boolean }
export type SiteImage = {
  src: string
  width: number
  height: number
  alt: L
  source: 'live' | 'zip' | 'html'
  /** Temporary image to swap before launch. */
  placeholder: boolean
}
