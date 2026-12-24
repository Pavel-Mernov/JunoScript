# juno-query

TanStack Query v5 descriptors for `InitHooks`. Use `QueryHook(options)` for cached queries, `MutationHook(options)` for writes and `InfiniteQueryHook(options)` for paginated queries. Pagination uses TanStack Query's `initialPageParam`, `getNextPageParam` and `fetchNextPage()` APIs.

## Shared cache and invalidation

```tsx
import { defineComponent, InitHooks } from 'juno-react'
import { MutationHook, QueryClient, QueryClientProvider, QueryHook } from 'juno-query'

type Todo = { id: number; title: string }
const client = new QueryClient()
const queryKey = ['todos'] as const

const readTodos = {
  queryKey,
  staleTime: 30_000,
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Todo[]> => {
    const response = await fetch('/api/todos', { signal })
    if (!response.ok) throw new Error('Could not load todos')
    return response.json()
  }
}

const TodoCount = defineComponent(function TodoCount(
  _props: object, { todos } = InitHooks({ todos: QueryHook(readTodos) })
) {
  return <p>{todos.data?.length ?? 0} задач</p>
})

const TodoList = defineComponent(function TodoList(
  _props: object,
  { todos, add } = InitHooks({
    todos: QueryHook(readTodos),
    add: MutationHook({
      mutationFn: async (title: string) => {
        const response = await fetch('/api/todos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title })
        })
        if (!response.ok) throw new Error('Could not create todo')
      },
      onSuccess: () => client.invalidateQueries({ queryKey })
    })
  })
) {
  return <>
    <button disabled={add.isPending} onClick={() => add.mutate('Новая задача')}>
      Добавить задачу
    </button>
    {(todos.isError || add.isError) && <p role="alert">Не удалось выполнить запрос</p>}
    <ul>{todos.data?.map(todo => <li key={todo.id}>{todo.title}</li>)}</ul>
  </>
})

export const App = () => <QueryClientProvider client={client}>
  <TodoCount />
  <TodoList />
</QueryClientProvider>
```

Both components subscribe to the same cache entry because they use the same client and query key. After the POST succeeds, invalidation refetches the active query and updates both components. The example expects GET and POST handlers at `/api/todos`.
