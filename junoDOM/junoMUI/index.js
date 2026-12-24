import { useMediaQuery, useTheme } from '@mui/material'
import { defineHook } from 'juno-react'

export * from '@mui/material'

export function ThemeHook() {
  return defineHook(useTheme)
}

export function MediaQueryHook(query, options) {
  return defineHook(() => useMediaQuery(query, options))
}
