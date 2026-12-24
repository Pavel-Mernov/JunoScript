# juno-router

React Router integration for Juno React hook dictionaries.

```ts
import { createElement, defineComponent, InitHooks } from 'juno-react'
import { BrowserRouter, NavigateHook, ParamsHook, Route, Routes } from 'juno-router'

const hooks = { navigate: NavigateHook(), params: ParamsHook('id') }

const ItemPage = defineComponent(function ItemPage(
  _props: object,
  { navigate, params } = InitHooks(hooks)
) {
  return createElement('button', { onClick: () => navigate(-1) }, params.id ?? 'Back')
})

export const App = () => createElement(BrowserRouter, null,
  createElement(Routes, null,
    createElement(Route, { path: '/items/:id', element: createElement(ItemPage, {}) })
  )
)
```

`NavigateHook()` returns React Router's navigation function. Pass a destination or a history offset such as `-1`. `ParamsHook('id', 'slug')` returns the named route parameters with inferred keys and uses `null` for missing values. Call `ParamsHook()` to read the parameters supplied by the router.

`LocationHook()` returns the current router location. Use `pathname`, `search`, and `hash` to read the current URL within the router.

`SearchParamsHook(defaultInit?)` returns a callable handle. Read a query value with `search('page')`, which returns `null` if the key is missing. Use `search.set(...pairs)` to change several keys in one navigation. Pass `null` to remove a key. Other query keys are preserved.

```ts
const { search } = InitHooks({ search: SearchParamsHook() })
const page = search('page')
search.set(['page', '2'], ['filter', null])
```

`MatchHook(pattern)` reads the current route match or returns `null` if the pattern does not match. `OutletContextHook<T>()` reads the context supplied by the parent outlet and returns `null` when there is no context.

All factories return `Hook` instances and must be initialized within a router.
