import { useCallback } from 'react'
import { useStore } from 'zustand'
import { defineHook } from 'juno-react'

export { create, createStore } from 'zustand'

export function StoreHook(store, selector) {
  return defineHook(() => useStore(store, selector))
}

export function SelectorHook(store, selector) {
  return defineHook(() => {
    const state = useStore(store)
    return useCallback((...args) => selector(state, ...args), [state, selector])
  })
}
