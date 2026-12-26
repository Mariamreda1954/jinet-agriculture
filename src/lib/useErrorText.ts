import { useTranslations } from 'next-intl'
import type { ApiError } from './api'

/** Turns the keys used by the validation rules and ApiError into text in the page's language. */
export function useErrorText() {
  const t = useTranslations()
  type Key = Parameters<typeof t>[0]
  return {
    /** The backend may send its own reason for a field; visitors then see a general one. */
    field: (message?: string) => {
      if (!message) return undefined
      return t.has(message as Key) ? t(message as Key) : t('errors.api.validation')
    },
    api: (error: ApiError) => t(`errors.api.${error.code}`),
  }
}
