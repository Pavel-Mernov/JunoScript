# juno-error-boundary

Пакет экспортирует `ErrorBoundary` и `useErrorBoundary` из react-error-boundary.

## Экран ошибки и повтор запроса

В примере `QueryHook` загружает профиль через `juno-query`. Настройка `throwOnError` передаёт ошибку запроса ближайшему `ErrorBoundary`. При нажатии «Повторить» `QueryErrorResetBoundary` сбрасывает состояние ошибки запроса, чтобы он мог выполниться после повторного монтирования.

```tsx
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { defineComponent, InitHooks } from 'juno-react'
import { ErrorBoundary, type FallbackProps } from 'juno-error-boundary'
import { Alert, Button, CircularProgress, Paper, Stack, Typography } from 'juno-mui'
import { QueryClient, QueryClientProvider, QueryHook } from 'juno-query'

type Profile = { name: string }

const client = new QueryClient()
const hooks = {
  profile: QueryHook({
    queryKey: ['profile'],
    throwOnError: true,
    retry: false,
    queryFn: async ({ signal }): Promise<Profile> => {
      const response = await fetch('/api/profile', { signal })
      if (!response.ok) throw new Error('Сервер не вернул профиль')
      return response.json()
    }
  })
}

const ProfilePanel = defineComponent(function ProfilePanel(
  _props: object,
  { profile } = InitHooks(hooks)
) {
  if (profile.isPending) return <CircularProgress aria-label="Загрузка профиля" />
  return <Typography variant="h6">{profile.data?.name ?? 'Профиль'}</Typography>
})

function ProfileError({ error, resetErrorBoundary }: FallbackProps) {
  return <Paper variant="outlined" sx={{ p: 3 }}>
    <Stack spacing={2} alignItems="flex-start">
      <Typography component="h2" variant="h6">Не удалось загрузить профиль</Typography>
      <Alert severity="error">
        {error instanceof Error ? error.message : 'Произошла неизвестная ошибка'}
      </Alert>
      <Button variant="contained" onClick={() => resetErrorBoundary()}>Повторить</Button>
    </Stack>
  </Paper>
}

export const App = () => <QueryClientProvider client={client}>
  <QueryErrorResetBoundary>
    {({ reset }) => <ErrorBoundary FallbackComponent={ProfileError} onReset={reset}>
      <ProfilePanel />
    </ErrorBoundary>}
  </QueryErrorResetBoundary>
</QueryClientProvider>
```

`GET /api/profile` должен возвращать объект вида `{ "name": "Анна" }`. В примере автоматические повторы отключены, чтобы после первого сбоя сразу отображалась кнопка ручного повтора.
