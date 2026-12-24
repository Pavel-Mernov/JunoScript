# juno-i18n

`TranslationHook(namespace)` returns the callable `t` function from react-i18next. `LanguageHook()` returns the current language and an asynchronous `changeLanguage(language)` method. Both factories return `Hook` instances for `InitHooks`.

```tsx
import { defineComponent, InitHooks, mount } from 'juno-react'
import {
  createInstance, I18nextProvider, initReactI18next, LanguageHook, TranslationHook
} from 'juno-i18n'

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'ru',
  fallbackLng: 'en',
  defaultNS: 'common',
  resources: {
    ru: { common: { welcome: 'Добро пожаловать', language: 'Язык', switchFailed: 'Не удалось сменить язык' } },
    en: { common: { welcome: 'Welcome', language: 'Language', switchFailed: 'Could not change the language' } }
  }
})

const Greeting = defineComponent(function Greeting(
  _props: object,
  { t, locale } = InitHooks({ t: TranslationHook('common'), locale: LanguageHook() })
) {
  return <>
    <h1>{t('welcome')}</h1>
    <label>
      {t('language')}
      <select value={locale.language ?? 'ru'} onChange={event => {
        void locale.changeLanguage(event.currentTarget.value).catch(() => {
          window.alert(t('switchFailed'))
        })
      }}>
        <option value="ru">Русский</option>
        <option value="en">English</option>
      </select>
    </label>
  </>
})

const App = () => <I18nextProvider i18n={i18n}><Greeting /></I18nextProvider>
mount(App, '#root')
```

The example initializes the resources before mounting. With lazy-loaded resources, `TranslationHook` follows react-i18next's Suspense configuration.
