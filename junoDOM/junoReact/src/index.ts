import { createElement, StrictMode, type ComponentType } from 'react'
import {
  createRoot as createReactRoot,
  hydrateRoot as hydrateReactRoot,
  type Root,
  type RootOptions
} from 'react-dom/client'

export interface MountOptions extends RootOptions {
  /** Wrap the application in React.StrictMode. Defaults to true. */
  strict?: boolean
  /** Hydrate server-rendered markup instead of replacing it. */
  hydrate?: boolean
}

export interface MountedApplication {
  root: Root
  unmount(): void
}

function resolveContainer(container: string | Element | DocumentFragment): Element | DocumentFragment {
  if (typeof container !== 'string') return container
  const element = document.querySelector(container)
  if (!element) throw new Error(`[juno-react] Cannot find mount element: ${container}`)
  return element
}

/** Mount a React component and return a small lifecycle handle. */
export function mount<P extends Record<string, unknown>>(
  component: ComponentType<P>,
  container: string | Element | DocumentFragment,
  props = {} as P,
  options: MountOptions = {}
): MountedApplication {
  const target = resolveContainer(container)
  const { strict = true, hydrate = false, ...rootOptions } = options
  const componentNode = createElement(component, props)
  const node = strict ? createElement(StrictMode, null, componentNode) : componentNode
  const root = hydrate
    ? hydrateReactRoot(target as Element, node, rootOptions)
    : createReactRoot(target, rootOptions)

  if (!hydrate) root.render(node)
  return { root, unmount: () => root.unmount() }
}

export { createReactRoot as createRoot, hydrateReactRoot as hydrateRoot }
export { createContext, createElement, Fragment, StrictMode } from 'react'
export type { ComponentType, ReactNode } from 'react'
export type { Root, RootOptions } from 'react-dom/client'
export {
  CallbackHook, ContextHook, defineComponent, defineHook, DispatchHook, EffectHook, Hook, InitHooks,
  MemoHook, MutationHook, QueryHook, ReducerHook, RefHook, SelectorHook, StateHook
} from './hooks.js'
export type {
  HookDependencies, HookDictionary, InitializedHooks, MutationHandle, MutationState,
  QueryHandle, QueryState, StateHandle, StoreContextValue
} from './hooks.js'
