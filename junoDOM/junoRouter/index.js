import { defineHook } from 'juno-react'
import {
  useLocation, useMatch, useNavigate, useOutletContext, useParams, useSearchParams
} from 'react-router-dom'

export { BrowserRouter, Link, MemoryRouter, NavLink, Outlet, Route, Routes } from 'react-router-dom'

export function NavigateHook() {
  return defineHook(useNavigate)
}

export function ParamsHook(...keys) {
  return defineHook(() => {
    const params = useParams()
    const selected = keys.length === 0 ? Object.keys(params) : keys
    return Object.fromEntries(selected.map(key => [
      key, Object.hasOwn(params, key) ? params[key] ?? null : null
    ]))
  })
}

export function LocationHook() {
  return defineHook(useLocation)
}

export function SearchParamsHook(defaultInit) {
  return defineHook(() => {
    const [params, setParams] = useSearchParams(defaultInit)
    return Object.assign(key => params.get(key), {
      set(...entries) {
        setParams(current => {
          const next = new URLSearchParams(current)
          for (const [key, value] of entries) {
            if (value == null) next.delete(key)
            else next.set(key, value)
          }
          return next
        })
      }
    })
  })
}

export function MatchHook(pattern) {
  return defineHook(() => {
    const match = useMatch(pattern)
    if (!match) return null
    const params = Object.fromEntries(
      Object.entries(match.params).map(([key, value]) => [key, value ?? null])
    )
    return { ...match, params }
  })
}

export function OutletContextHook() {
  return defineHook(() => useOutletContext() ?? null)
}
