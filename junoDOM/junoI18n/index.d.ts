import type { i18n } from 'i18next'
import type { Hook } from 'juno-react'
import type { useTranslation } from 'react-i18next'

export { createInstance } from 'i18next'
export { I18nextProvider, initReactI18next } from 'react-i18next'

export function TranslationHook(namespace?: Parameters<typeof useTranslation>[0]):
  Hook<ReturnType<typeof useTranslation>['t']>

export interface LanguageHandle {
  readonly language: string | null
  readonly changeLanguage: (language: string) => ReturnType<i18n['changeLanguage']>
}

export function LanguageHook(): Hook<LanguageHandle>
