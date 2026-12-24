# juno-table

`TableHook(options)` wraps TanStack Table v8 and returns a `Hook` for `InitHooks`.

```tsx
import { defineComponent, InitHooks } from 'juno-react'
import {
  TableHook, flexRender, getCoreRowModel, getFilteredRowModel,
  getSortedRowModel, getPaginationRowModel, type ColumnDef
} from 'juno-table'
import {
  Stack, TextField, Table, TableHead, TableBody, TableRow,
  TableCell, TableSortLabel, TablePagination
} from 'juno-mui'

type Person = { name: string; city: string }
const data: Person[] = [
  { name: 'Анна', city: 'Казань' },
  { name: 'Иван', city: 'Москва' },
  { name: 'Мария', city: 'Пермь' },
  { name: 'Олег', city: 'Казань' }
]
const columns: ColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Имя' },
  { accessorKey: 'city', header: 'Город' }
]

const hooks = {
  table: TableHook({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { globalFilter: '', pagination: { pageIndex: 0, pageSize: 2 } }
  })
}

export const PeopleTable = defineComponent(function PeopleTable(
  _props: object,
  { table } = InitHooks(hooks)
) {
  const { pageIndex, pageSize } = table.getState().pagination

  return <Stack spacing={2}>
    <TextField label="Поиск по имени и городу"
      value={table.getState().globalFilter ?? ''}
      onChange={event => table.setGlobalFilter(event.currentTarget.value)} />
    <Table aria-label="Сотрудники">
      <TableHead>
        {table.getHeaderGroups().map(group => <TableRow key={group.id}>
          {group.headers.map(header => {
            const sorted = header.column.getIsSorted()
            return <TableCell key={header.id} sortDirection={sorted}>
              <TableSortLabel active={sorted !== false} direction={sorted || 'asc'}
                onClick={header.column.getToggleSortingHandler()}>
                {flexRender(header.column.columnDef.header, header.getContext())}
              </TableSortLabel>
            </TableCell>
          })}
        </TableRow>)}
      </TableHead>
      <TableBody>
        {table.getRowModel().rows.map(row => <TableRow key={row.id}>
          {row.getVisibleCells().map(cell => <TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>)}
        </TableRow>)}
      </TableBody>
    </Table>
    <TablePagination component="div"
      count={table.getFilteredRowModel().rows.length}
      page={pageIndex} rowsPerPage={pageSize} rowsPerPageOptions={[2, 4]}
      labelRowsPerPage="Строк на странице"
      onPageChange={(_event, page) => table.setPageIndex(page)}
      onRowsPerPageChange={event => {
        table.setPageSize(Number(event.target.value))
        table.setPageIndex(0)
      }} />
  </Stack>
})
```

The example uses client-side filtering, sorting and pagination. The pager shows the filtered row count, while the table renders the current page.
