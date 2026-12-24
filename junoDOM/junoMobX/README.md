# juno-mobx

Use MobX with Juno React hook dictionaries. Wrap the rendered component with `observer` so it tracks observable values read during rendering.

```ts
import { createElement, defineComponent, InitHooks } from 'juno-react'
import { ObservableHook, observer } from 'juno-mobx'

const hooks = {
  store: ObservableHook(() => ({
    count: 0,
    increment() { this.count++ }
  }))
}

export const Counter = observer(defineComponent(function Counter(
  _props: object,
  { store } = InitHooks(hooks)
) {
  return createElement('button', { onClick: () => store.increment() }, store.count)
}))
```

For a shared MobX store, `SelectorHook(store, selector)` returns a callable selector. Call it during an observed render to track the values it reads.
