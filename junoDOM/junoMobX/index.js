import { useLocalObservable } from 'mobx-react-lite'
import { defineHook } from 'juno-react'

export { action, makeAutoObservable, observable, runInAction } from 'mobx'
export { observer } from 'mobx-react-lite'

export function ObservableHook(initializer) {
  return defineHook(() => useLocalObservable(initializer))
}

export function SelectorHook(store, selector) {
  return defineHook(() => (...args) => selector(store, ...args))
}
