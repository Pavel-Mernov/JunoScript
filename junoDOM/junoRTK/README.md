# juno-rtk

Use Redux Toolkit stores with `juno-react` hook dictionaries. Wrap your component tree in `<Provider store={store}>`.

```ts
import { InitHooks } from 'juno-react'
import { DispatchHook, SelectorHook } from 'juno-rtk'
import { store, increment } from './store.js'

type RootState = ReturnType<typeof store.getState>

const hooks = {
  selectCount: SelectorHook((state: RootState) => state.counter.value),
  dispatch: DispatchHook<typeof store.dispatch>()
}

function useCounter() {
  const { selectCount, dispatch } = InitHooks(hooks)
  return { count: selectCount(), increment: () => dispatch(increment()) }
}
```

`SelectorHook` subscribes to the Redux state snapshot and returns a function. The selector runs when you call that function. Additional call arguments are forwarded after the state.
