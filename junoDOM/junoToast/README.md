# juno-toast

`ToastHook()` returns a `Hook` for `InitHooks`. Its value is Sonner's callable notification API, including `toast.success()` and `toast.error()`. Mount one `Toaster` in the application.

## Notifications for a juno-query mutation

```tsx
import { defineComponent, InitHooks } from 'juno-react'
import { MutationHook, QueryClient, QueryClientProvider } from 'juno-query'
import { ToastHook, Toaster } from 'juno-toast'

const client = new QueryClient()

const SaveProfile = defineComponent(function SaveProfile(
  props: { name: string },
  { toast } = InitHooks({ toast: ToastHook() })
) {
  const { save } = InitHooks({
    save: MutationHook({
      async mutationFn(profile: { name: string }) {
        const response = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profile)
        })
        if (!response.ok) throw new Error('Сервер не сохранил профиль')
      },
      onSuccess: () => {
        toast.success('Профиль сохранён')
      },
      onError: error => {
        toast.error('Не удалось сохранить профиль', { description: error.message })
      }
    })
  })

  return <button type="button" disabled={save.isPending}
    onClick={() => save.mutate({ name: props.name })}>
    {save.isPending ? 'Сохранение…' : 'Сохранить профиль'}
  </button>
})

export const App = () => <QueryClientProvider client={client}>
  <SaveProfile name="Анна" />
  <Toaster richColors />
</QueryClientProvider>
```

The example sends `PUT /api/profile`. A successful response triggers a success toast. HTTP and network errors trigger an error toast.
