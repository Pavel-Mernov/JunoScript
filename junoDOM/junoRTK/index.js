import { useCallback, useContext, useSyncExternalStore } from 'react'
import { ReactReduxContext, useDispatch, useStore } from 'react-redux'
import { defineHook } from 'juno-react'

export { configureStore, createSlice } from '@reduxjs/toolkit'
export { Provider } from 'react-redux'

export function SelectorHook(selector) {
  return defineHook(() => {
    const store = useStore()
    const getServerState = useContext(ReactReduxContext)?.getServerState ?? store.getState
    const state = useSyncExternalStore(store.subscribe, store.getState, getServerState)
    return useCallback((...args) => selector(state, ...args), [state, selector])
  })
}

export function DispatchHook() {
  return defineHook(useDispatch)
}
