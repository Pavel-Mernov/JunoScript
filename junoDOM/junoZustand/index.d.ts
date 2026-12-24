import type { Hook } from 'juno-react'
import type { StoreApi } from 'zustand'

export { create, createStore } from 'zustand'

type ReadableStore<State> = Pick<StoreApi<State>, 'getState' | 'getInitialState' | 'subscribe'>

export function StoreHook<State>(store: ReadableStore<State>): Hook<State>
export function StoreHook<State, Result>(
  store: ReadableStore<State>,
  selector: (state: State) => Result
): Hook<Result>
export function SelectorHook<State, Args extends unknown[], Result>(
  store: ReadableStore<State>,
  selector: (state: State, ...args: Args) => Result
): Hook<(...args: Args) => Result>
