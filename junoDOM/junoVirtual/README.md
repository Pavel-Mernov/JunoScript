# juno-virtual

`VirtualizerHook(options)` wraps TanStack Virtual v3's element virtualizer and returns a `Hook` for `InitHooks`.

## A 50,000-row MUI table

```tsx
import { useRef } from 'react'
import { defineComponent, InitHooks } from 'juno-react'
import { TableHook, flexRender, getCoreRowModel, type ColumnDef } from 'juno-table'
import { VirtualizerHook } from 'juno-virtual'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from 'juno-mui'

type Entry = { id: number; name: string }
const data = Array.from({ length: 50_000 }, (_, index) => ({
  id: index + 1,
  name: `Запись ${index + 1}`
}))
const columns: ColumnDef<Entry>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Название' }
]
const tableHook = TableHook({
  data,
  columns,
  getRowId: row => String(row.id),
  getCoreRowModel: getCoreRowModel()
})
const rowHeight = 40
const headerHeight = 40

export const LargeTable = defineComponent(function LargeTable(_props: object) {
  const container = useRef<HTMLDivElement>(null)
  const { table } = InitHooks({ table: tableHook })
  const rows = table.getRowModel().rows

  const { virtualizer } = InitHooks({
    virtualizer: VirtualizerHook({
      count: rows.length,
      getScrollElement: () => container.current,
      getItemKey: index => rows[index].id,
      estimateSize: () => rowHeight,
      scrollMargin: headerHeight,
      overscan: 8
    })
  })

  const items = virtualizer.getVirtualItems()
  const first = items[0]
  const last = items[items.length - 1]
  const total = virtualizer.getTotalSize()
  const before = first ? first.start - headerHeight : 0
  const after = last ? total - (last.end - headerHeight) : total
  const spacer = (height: number) => (
    <TableRow aria-hidden="true">
      <TableCell colSpan={columns.length} sx={{ height, padding: 0, border: 0 }} />
    </TableRow>
  )

  return <TableContainer ref={container} sx={{ height: 480, overflow: 'auto' }}>
    <Table stickyHeader size="small" aria-label="Записи" aria-rowcount={rows.length + 1}
      sx={{ tableLayout: 'fixed' }}>
      <TableHead>
        {table.getHeaderGroups().map(group => <TableRow key={group.id} aria-rowindex={1}>
          {group.headers.map(header => <TableCell key={header.id}
            sx={{ height: headerHeight, boxSizing: 'border-box', py: 0 }}>
            {flexRender(header.column.columnDef.header, header.getContext())}
          </TableCell>)}
        </TableRow>)}
      </TableHead>
      <TableBody>
        {before > 0 && spacer(before)}
        {items.map(item => {
          const row = rows[item.index]
          return <TableRow key={row.id} aria-rowindex={item.index + 2}>
            {row.getVisibleCells().map(cell => <TableCell key={cell.id}
              sx={{ height: rowHeight, boxSizing: 'border-box', py: 0, whiteSpace: 'nowrap' }}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>)}
          </TableRow>
        })}
        {after > 0 && spacer(after)}
      </TableBody>
    </Table>
  </TableContainer>
})
```

The spacer rows preserve the scroll height. `scrollMargin` accounts for the fixed-height header above the rows, and `overscan` renders eight extra rows on each side of the visible range when available.
