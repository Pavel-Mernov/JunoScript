import type {
  DefaultError, InfiniteData, QueryClient, QueryKey, useInfiniteQuery,
  UseInfiniteQueryResult, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult
} from '@tanstack/react-query'
import type { Hook } from 'juno-react'

export { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export function QueryHook<Data = unknown, Error = DefaultError, Selected = Data, Key extends QueryKey = QueryKey>(
  options: UseQueryOptions<Data, Error, Selected, Key>
): Hook<UseQueryResult<Selected, Error>>

export function MutationHook<Data = unknown, Error = DefaultError, Variables = void, Context = unknown>(
  options: UseMutationOptions<Data, Error, Variables, Context>
): Hook<UseMutationResult<Data, Error, Variables, Context>>

export function InfiniteQueryHook<
  Page = unknown, Error = DefaultError, Selected = InfiniteData<Page>,
  Key extends QueryKey = QueryKey, PageParam = unknown
>(options: Parameters<typeof useInfiniteQuery<Page, Error, Selected, Key, PageParam>>[0]):
  Hook<UseInfiniteQueryResult<Selected, Error>>

export function QueryClientHook(): Hook<QueryClient>
