import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { defineHook } from 'juno-react'

export { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export function QueryHook(options) {
  return defineHook(() => useQuery(options))
}

export function MutationHook(options) {
  return defineHook(() => useMutation(options))
}

export function InfiniteQueryHook(options) {
  return defineHook(() => useInfiniteQuery(options))
}

export function QueryClientHook() {
  return defineHook(() => useQueryClient())
}
