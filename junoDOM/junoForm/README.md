# juno-form

`FormHook(options)` creates a React Hook Form instance. `FieldHook(name, options?)` provides a controlled field and its validation state. `FieldArrayHook(name, options?)` manages rows in an array field. All three return `Hook` instances for `InitHooks`.

Field hooks read `control` from the nearest `FormProvider` or accept it explicitly in their options.

## Profile form with juno-mui

```tsx
import { defineComponent, InitHooks } from 'juno-react'
import { FieldArrayHook, FieldHook, FormHook, FormProvider } from 'juno-form'
import { Alert, Button, Stack, TextField } from 'juno-mui'

type Profile = { email: string; links: { url: string }[] }

const LinkField = defineComponent(function LinkField(
  { index }: { index: number },
  { link } = InitHooks({
    link: FieldHook<Profile, `links.${number}.url`>(`links.${index}.url`, {
      rules: { required: 'Введите ссылку' }
    })
  })
) {
  const { ref, ...input } = link.field
  return <TextField {...input} inputRef={ref} label="Ссылка"
    error={link.fieldState.invalid} helperText={link.fieldState.error?.message} />
})

const Fields = defineComponent(function Fields(
  _props: object,
  { email, links } = InitHooks({
    email: FieldHook<Profile, 'email'>('email', {
      rules: {
        required: 'Введите email',
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Проверьте формат email' }
      }
    }),
    links: FieldArrayHook<Profile, 'links'>('links')
  })
) {
  const { ref, ...input } = email.field
  return <Stack spacing={2}>
    <TextField {...input} inputRef={ref} label="Email" type="email"
      error={email.fieldState.invalid} helperText={email.fieldState.error?.message} />
    {links.fields.map((row, index) => <Stack key={row.id} direction="row" spacing={1}>
      <LinkField index={index} />
      <Button type="button" onClick={() => links.remove(index)}>Удалить</Button>
    </Stack>)}
    <Button type="button" onClick={() => links.append({ url: '' })}>Добавить ссылку</Button>
  </Stack>
})

export const ProfileForm = defineComponent(function ProfileForm(
  _props: object,
  { form } = InitHooks({
    form: FormHook<Profile>({ defaultValues: { email: '', links: [] } })
  })
) {
  const submit = form.handleSubmit(async profile => {
    form.clearErrors('root')
    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      })
      if (!response.ok) throw new Error('Profile request failed')
    } catch {
      form.setError('root.server', { message: 'Не удалось сохранить профиль' })
    }
  })

  return <FormProvider {...form}>
    <Stack component="form" noValidate onSubmit={submit} spacing={2}>
      <Fields />
      {form.formState.errors.root?.server?.message &&
        <Alert severity="error">{form.formState.errors.root.server.message}</Alert>}
      <Button type="submit" disabled={form.formState.isSubmitting}>Сохранить</Button>
    </Stack>
  </FormProvider>
})
```

The example submits validated data to an application endpoint at `POST /api/profile`.
