declare module 'react' {
  export type ComponentType<P = Record<string, unknown>> = (props: P) => unknown
  export type ReactNode = unknown
  export function useState<T>(initial: T | (() => T)): [T, (update: (previous: T) => T) => void]
  export interface Context<T> { Provider: unknown; Consumer: unknown }
  export function createContext<T>(value: T): Context<T>
  export function useContext<T>(context: Context<T>): T
  export function useCallback<Args extends unknown[], Result>(callback: (...args: Args) => Result, dependencies: readonly unknown[]): (...args: Args) => Result
  export function useMemo<T>(factory: () => T, dependencies: readonly unknown[]): T
  export function useReducer<State, Action>(
    reducer: (state: State, action: Action) => State,
    initialState: State
  ): [State, (action: Action) => void]
  export function useReducer<State, Action, Initial>(
    reducer: (state: State, action: Action) => State,
    initial: Initial,
    initializer: (initial: Initial) => State
  ): [State, (action: Action) => void]
  export function useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void
  export function useRef<T>(initial: T): { current: T }
  export function createElement(type: unknown, props?: unknown, ...children: unknown[]): unknown
  export const Fragment: unknown
  export const StrictMode: unknown
}

declare module 'react-dom/client' {
  export interface Root {
    render(node: unknown): void
    unmount(): void
  }
  export interface RootOptions {
    identifierPrefix?: string
    onRecoverableError?: (error: unknown, errorInfo: unknown) => void
  }
  export function createRoot(container: Element | DocumentFragment, options?: RootOptions): Root
  export function hydrateRoot(container: Element | Document, node: unknown, options?: RootOptions): Root
}

declare module 'react/jsx-runtime' {
  export const Fragment: unknown
  export function jsx(type: unknown, props: unknown, key?: unknown): unknown
  export function jsxs(type: unknown, props: unknown, key?: unknown): unknown
}

declare module 'react/jsx-dev-runtime' {
  export const Fragment: unknown
  export function jsxDEV(type: unknown, props: unknown, key?: unknown, isStaticChildren?: boolean, source?: unknown, self?: unknown): unknown
}
