import { defineHook } from 'juno-react'
import { useTranslation } from 'react-i18next'

export { createInstance } from 'i18next'
export { I18nextProvider, initReactI18next } from 'react-i18next'

export function TranslationHook(namespace) {
  return defineHook(() => useTranslation(namespace).t)
}

export function LanguageHook() {
  return defineHook(() => {
    const { i18n } = useTranslation(undefined, { useSuspense: false })
    return {
      language: i18n.language ?? null,
      changeLanguage: language => i18n.changeLanguage(language)
    }
  })
}
