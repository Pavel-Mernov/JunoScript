import type { Hook } from 'juno-react'

export { action, makeAutoObservable, observable, runInAction } from 'mobx'
export { observer } from 'mobx-react-lite'

export function ObservableHook<Store extends object>(initializer: () => Store): Hook<Store>
export function SelectorHook<Store, Args extends unknown[], Result>(
  store: Store,
  selector: (store: Store, ...args: Args) => Result
): Hook<(...args: Args) => Result>
