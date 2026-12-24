import type { Dispatch } from '@reduxjs/toolkit'
import type { Hook } from 'juno-react'

export { configureStore, createSlice } from '@reduxjs/toolkit'
export { Provider } from 'react-redux'

export function SelectorHook<State, Args extends unknown[], Result>(
  selector: (state: State, ...args: Args) => Result
): Hook<(...args: Args) => Result>

export function DispatchHook<AppDispatch extends Dispatch = Dispatch>():
  Hook<AppDispatch>
