import { useVirtualizer } from '@tanstack/react-virtual'
import { defineHook } from 'juno-react'

export function VirtualizerHook(options) {
  return defineHook(() => useVirtualizer(options))
}
