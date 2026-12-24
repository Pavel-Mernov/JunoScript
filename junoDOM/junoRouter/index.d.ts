import type { Hook } from 'juno-react'
import type { NavigateFunction, PathMatch, PathPattern, useLocation, useSearchParams } from 'react-router-dom'

export { BrowserRouter, Link, MemoryRouter, NavLink, Outlet, Route, Routes } from 'react-router-dom'

export function NavigateHook(): Hook<NavigateFunction>

export function ParamsHook<Key extends string>(...keys: [Key, ...Key[]]):
  Hook<Readonly<Record<Key, string | null>>>
export function ParamsHook<Key extends string = string>():
  Hook<Readonly<Partial<Record<Key, string | null>>>>

export function LocationHook(): Hook<ReturnType<typeof useLocation>>

export interface SearchParamsHandle {
  (key: string): string | null
  set(...entries: ReadonlyArray<readonly [key: string, value: string | null]>): void
}

export function SearchParamsHook(defaultInit?: Parameters<typeof useSearchParams>[0]):
  Hook<SearchParamsHandle>

export type RouteMatch = Omit<PathMatch, 'params'> & {
  readonly params: Readonly<Record<string, string | null>>
}

export function MatchHook(pattern: string | PathPattern): Hook<RouteMatch | null>
export function OutletContextHook<T = unknown>(): Hook<NonNullable<T> | null>
