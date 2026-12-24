# juno-mui

Material UI components, theming and hook descriptors for Juno React.

```ts
import { createElement, defineComponent, InitHooks } from 'juno-react'
import { Button, MediaQueryHook, ThemeHook } from 'juno-mui'

const hooks = {
  theme: ThemeHook(),
  wide: MediaQueryHook(theme => theme.breakpoints.up('md'))
}

export const ResponsiveButton = defineComponent(function ResponsiveButton(
  props: { label: string },
  { theme, wide } = InitHooks(hooks)
) {
  return createElement(Button, {
    size: wide ? 'large' : 'small',
    sx: { margin: theme.spacing(1) }
  }, props.label)
})
```

Wrap the component in a Material UI `ThemeProvider` when using a custom theme or a theme-based media query. The package re-exports `@mui/material`, including `ThemeProvider` and `createTheme`. Both hook factories return `Hook` instances for `InitHooks`.
