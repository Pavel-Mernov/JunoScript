# juno-testing

Пакет экспортирует React Testing Library и `userEvent` для пользовательских действий.

## Тест экрана ошибки и повторного запроса

Пример использует Vitest с окружением `jsdom`. Первый вызов функции запроса завершается ошибкой. Тест дожидается экрана ошибки, нажимает «Повторить» и проверяет, что появился профиль.

```tsx
// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ErrorBoundary, type FallbackProps } from 'juno-error-boundary'
import { Alert, Button } from 'juno-mui'
import { QueryClient, QueryClientProvider, QueryHook } from 'juno-query'
import { defineComponent, InitHooks } from 'juno-react'
import { cleanup, render, screen, userEvent } from 'juno-testing'

afterEach(cleanup)

function ProfileError({ resetErrorBoundary }: FallbackProps) {
  return <>
    <Alert severity="error">Не удалось загрузить профиль</Alert>
    <Button onClick={() => resetErrorBoundary()}>Повторить</Button>
  </>
}

test('после ошибки кнопка «Повторить» заново загружает профиль', async () => {
  const user = userEvent.setup()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const loadProfile = vi.fn<() => Promise<{ name: string }>>()
    .mockRejectedValueOnce(new Error('Сервер недоступен'))
    .mockResolvedValueOnce({ name: 'Анна' })

  const Profile = defineComponent(function Profile(
    _props: object,
    { profile } = InitHooks({
      profile: QueryHook({ queryKey: ['profile'], queryFn: loadProfile, throwOnError: true })
    })
  ) {
    if (profile.isPending) return <p role="status">Загрузка…</p>
    return <h1>{profile.data?.name}</h1>
  })

  const view = render(
    <QueryClientProvider client={client}>
      <QueryErrorResetBoundary>
        {({ reset }) => <ErrorBoundary FallbackComponent={ProfileError} onReset={reset}>
          <Profile />
        </ErrorBoundary>}
      </QueryErrorResetBoundary>
    </QueryClientProvider>
  )

  try {
    expect((await screen.findByRole('alert')).textContent).toContain('Не удалось загрузить профиль')
    expect(loadProfile).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Повторить' }))

    expect(await screen.findByRole('heading', { name: 'Анна' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(loadProfile).toHaveBeenCalledTimes(2)
  } finally {
    view.unmount()
    client.clear()
  }
})
```

Сохраните пример как `profile-error.test.tsx` и запустите его командой `npx vitest run profile-error.test.tsx` в проекте с Vitest, jsdom и указанными импортами.
