# juno-react

React integration and a small Vite command for JunoScript applications.

```sh
npm install juno-react react react-dom
npm install -D vite vite-plugin-junoscript
```

## Library

```ts
import { mount } from 'juno-react'
import App from './App.js'

const application = mount(App, '#root', { title: 'JunoScript' })
// application.unmount()
```

`mount` uses Strict Mode by default. Pass `{ strict: false }` as the fourth argument to disable it, or `{ hydrate: true }` to hydrate server-rendered markup.

The package also exposes `juno-react/jsx-runtime`, so it can be used as a TypeScript `jsxImportSource`.

### Hooks in component parameters

```ts
import { createElement, defineComponent, InitHooks, StateHook } from 'juno-react'
import type { HookDictionary, InitializedHooks } from 'juno-react'

const hookDefinitions = { count: StateHook(() => 0) } satisfies HookDictionary
type Hooks = InitializedHooks<typeof hookDefinitions>

export const Counter = defineComponent(function Counter(
  props: { label: string },
  hooks: Hooks = InitHooks(hookDefinitions)
) {
  const { count } = hooks
  return createElement('button', { onClick: () => count.set(count() + 1) },
    props.label + ': ' + count())
})
```

`defineComponent` passes only props to the function, so the default hooks parameter runs during React rendering. Keep the same hook keys and order on every render. You can construct the dictionary in the parameter default when a hook needs props. Dictionary entries describe hooks, while the second parameter receives their initialized handles. Type parameters are erased at runtime, so `InitHooks` takes the actual dictionary.

- `EffectHook(callback, deps)` runs after commit. A synchronously returned function is used for cleanup. Async callbacks are supported and rejected promises are logged.
- `RefHook(initial)` returns a stable ref with a mutable `current` property.
- `ContextHook(context)` reads a React context created with `createContext`.
- `CallbackHook(callback, deps)` returns a memoized callback with the original argument and return types.
- `MemoHook(factory, deps)` returns the memoized result of the factory.
- `SelectorHook(context, selector)` returns a function. Calling it with any extra arguments runs `selector(state, ...args)` against the context state from that render.
- `DispatchHook(context)` returns the dispatch function from the same context. Pass a React context with a `StoreContextValue<State, Action>` value containing `state` and `dispatch`, such as values from `useReducer`.
- `ReducerHook(reducer, initialState)` returns a memoized `{ state, dispatch }` value. Pass it directly as the context Provider's `value`. With `ReducerHook(reducer, initialArg, initializer)`, React calls the initializer to derive the initial state from `initialArg`.
- `QueryHook(query, dependencies?)` runs on mount, dependency changes, and `reload()`. It exposes `status`, `data`, and `error`. The query receives an `AbortSignal` and should pass it to cancellable operations such as `fetch`. Include any props used by the query in its dependency list.
- `MutationHook(mutation)` starts in `idle` and runs when you call `mutate(input)`. The returned object has read-only fields `status`, `data`, `error`, and `mutate`. Each call returns a promise with its own result or rejection. When calls overlap, only the latest call updates the displayed state.

`EffectHook`, `CallbackHook`, and `MemoHook` require a dependency tuple. Pass `[]` when there are no dependencies.

Each dictionary entry must be an instance of a `Hook` subclass. For a custom hook, extend `Hook<Result>` and implement `use()`, or call `defineHook(useMyHook)` to create an instance. The built-in and `juno-rtk` factories both return `Hook` instances.

## CLI

The executable delegates to the Vite installation in the current project and preserves all Vite arguments:

```sh
npx juno-react
npx juno-react build
npx juno-react preview --port 4173
```
