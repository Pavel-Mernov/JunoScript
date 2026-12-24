import { useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ComponentType, type Context, type ReactNode } from 'react'

export abstract class Hook<Handle = unknown> {
  declare protected readonly hookBrand: void
  abstract use(): Handle
}

export type HookDictionary = { readonly [key: string]: Hook }
export type HookDependencies = readonly [] | readonly [unknown, ...unknown[]]

export type InitializedHooks<D extends HookDictionary> = {
  readonly [K in keyof D]: ReturnType<D[K]['use']>
}

export function defineHook<Handle>(use: () => Handle): Hook<Handle> {
  return new class extends Hook<Handle> {
    use = use
  }()
}

function checkDependencies(dependencies: HookDependencies): void {
  if (!Array.isArray(dependencies)) {
    throw new TypeError('[juno-react] Expected a dependency tuple, such as [].')
  }
}

export interface StateHandle<T> {
  (): T
  set(value: T): void
}

export function StateHook(): Hook<StateHandle<null>>
export function StateHook<T>(initial: T | (() => T)): Hook<StateHandle<T>>
export function StateHook<T>(initial: T | (() => T) | null = null) {
  return defineHook((): StateHandle<T | null> => {
    const [value, setValue] = useState(initial)
    return Object.assign(() => value, {
      set(next: T | null) {
        setValue(() => next)
      }
    })
  })
}

export function EffectHook(
  callback: () => unknown,
  dependencies: HookDependencies
) {
  checkDependencies(dependencies)
  return defineHook((): void => {
    useEffect(() => {
      const cleanup = callback()
      if (typeof cleanup === 'function') return () => { cleanup() }
      void Promise.resolve(cleanup).catch(error => {
        console.error('[juno-react] EffectHook failed:', error)
      })
    }, dependencies)
  })
}

export function RefHook<T>(initial: T) {
  return defineHook(() => useRef(initial))
}

export function ContextHook<T>(context: Context<T>) {
  return defineHook(() => useContext(context))
}

export function CallbackHook<Args extends unknown[], Result>(
  callback: (...args: Args) => Result,
  dependencies: HookDependencies
) {
  checkDependencies(dependencies)
  return defineHook(() => useCallback(callback, dependencies))
}

export function MemoHook<T>(factory: () => T, dependencies: HookDependencies) {
  checkDependencies(dependencies)
  return defineHook(() => useMemo(factory, dependencies))
}

export interface StoreContextValue<State, Action> {
  readonly state: State
  readonly dispatch: (action: Action) => void
}

export function ReducerHook<State, Action>(
  reducer: (state: State, action: Action) => State,
  initialState: NoInfer<State>
): Hook<StoreContextValue<State, Action>>
export function ReducerHook<State, Action, Initial>(
  reducer: (state: State, action: Action) => State,
  initial: Initial,
  initializer: (initial: Initial) => NoInfer<State>
): Hook<StoreContextValue<State, Action>>
export function ReducerHook<State, Action, Initial>(
  reducer: (state: State, action: Action) => State,
  initial: State | Initial,
  initializer?: (initial: Initial) => State
) {
  // The overload without an initializer requires the initial value to be State.
  const initialize = initializer ?? ((value: State | Initial) => value as State)
  return defineHook((): StoreContextValue<State, Action> => {
    const [state, dispatch] = useReducer(reducer, initial as Initial, initialize)
    return useMemo(() => ({ state, dispatch }), [state, dispatch])
  })
}

export function SelectorHook<State, Action, Args extends unknown[], Result>(
  context: Context<StoreContextValue<State, Action>>,
  selector: (state: State, ...args: Args) => Result
) {
  return defineHook(() => {
    const { state } = useContext(context)
    return useCallback((...args: Args) => selector(state, ...args), [state, selector])
  })
}

export function DispatchHook<State, Action>(context: Context<StoreContextValue<State, Action>>) {
  return defineHook(() => useContext(context).dispatch)
}

export type QueryState<T> = Readonly<
  | { status: 'loading'; data: undefined; error: undefined }
  | { status: 'success'; data: T; error: undefined }
  | { status: 'error'; data: undefined; error: unknown }
>

export type QueryHandle<T> = QueryState<T> & { readonly reload: () => void }

export type MutationState<T> = QueryState<T> |
  Readonly<{ status: 'idle'; data: undefined; error: undefined }>

export type MutationHandle<Input, Result> = MutationState<Result> & {
  readonly mutate: (input: Input) => Promise<Result>
}

export function MutationHook<Input, Result>(
  mutation: (input: Input) => Result | PromiseLike<Result>
) {
  return defineHook((): MutationHandle<Input, Result> => {
    const latest = useRef(0)
    const [state, setState] = useState<MutationState<Result>>({
      status: 'idle', data: undefined, error: undefined
    })

    useEffect(() => () => { latest.current += 1 }, [])

    async function mutate(input: Input): Promise<Result> {
      const revision = ++latest.current
      setState(() => ({ status: 'loading', data: undefined, error: undefined }))

      try {
        const data = await mutation(input)
        if (revision === latest.current) {
          setState(() => ({ status: 'success', data, error: undefined }))
        }
        return data
      } catch (error) {
        if (revision === latest.current) {
          setState(() => ({ status: 'error', data: undefined, error }))
        }
        throw error
      }
    }

    return Object.freeze({ ...state, mutate })
  })
}

export function QueryHook<T>(
  query: (signal: AbortSignal) => T | PromiseLike<T>,
  dependencies: readonly unknown[] = []
) {
  return defineHook((): QueryHandle<T> => {
    const [revision, setRevision] = useState(0)
    const [state, setState] = useState<QueryState<T>>({
      status: 'loading', data: undefined, error: undefined
    })

    useEffect(() => {
      const controller = new AbortController()
      setState(() => ({ status: 'loading', data: undefined, error: undefined }))

      async function run() {
        try {
          const data = await query(controller.signal)
          if (!controller.signal.aborted) {
            setState(() => ({ status: 'success', data, error: undefined }))
          }
        } catch (error) {
          if (!controller.signal.aborted) {
            setState(() => ({ status: 'error', data: undefined, error }))
          }
        }
      }

      void run()
      return () => controller.abort()
    }, [revision, ...dependencies])

    return Object.freeze({ ...state, reload: () => setRevision(previous => previous + 1) })
  })
}

/** Call during render with the same hook keys and order on every render. */
export function InitHooks<D extends HookDictionary>(dictionary: D): InitializedHooks<D> {
  const entries = Object.entries(dictionary)
  for (const [key, hook] of entries) {
    if (!(hook instanceof Hook)) {
      throw new TypeError(`[juno-react] Hook "${key}" must be an instance of Hook.`)
    }
  }
  return Object.fromEntries(
    entries.map(([key, hook]) => [key, hook.use()])
  ) as InitializedHooks<D>
}

/** Pass only props so the component's second parameter uses its default initializer. */
export function defineComponent<P extends object>(
  component: (props: P) => ReactNode
): ComponentType<P> {
  return function JunoComponent(props: P) {
    return component(props)
  }
}
