import type { Theme, useMediaQuery } from '@mui/material'
import type { Hook } from 'juno-react'

export * from '@mui/material'

export function ThemeHook(): Hook<Theme>
export function MediaQueryHook(
  query: string | ((theme: Theme) => string),
  options?: Parameters<typeof useMediaQuery>[1]
): Hook<boolean>
