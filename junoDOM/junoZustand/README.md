# juno-zustand

Use Zustand stores with Juno React hook dictionaries.

```ts
import { createStore, SelectorHook, StoreHook } from 'juno-zustand'

const store = createStore(() => ({ count: 0 }))

const hooks = {
  count: StoreHook(store, state => state.count),
  selectCount: SelectorHook(store, (state, offset: number) => state.count + offset)
}
```

Pass the dictionary to `InitHooks`. `StoreHook` returns the selected value and subscribes to it. Without a selector it returns the whole state. `SelectorHook` returns a function that reads the state snapshot from its render, and subscribes to the whole store.
