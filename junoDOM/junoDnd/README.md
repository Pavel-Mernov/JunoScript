# juno-dnd

`DraggableHook(options)`, `DroppableHook(options)` and `SortableHook(options)` wrap dnd-kit hooks and return `Hook` instances for `InitHooks`. Render the hooks under a `DndContext`. Sortable items also use a `SortableContext` whose IDs match the rendered order.

## Reorder rows in a juno-mui table

```tsx
import { useState, type ReactNode } from 'react'
import { defineComponent, InitHooks } from 'juno-react'
import {
  CSS, DndContext, KeyboardSensor, PointerSensor, SortableContext, SortableHook,
  arrayMove, closestCenter, sortableKeyboardCoordinates, verticalListSortingStrategy,
  useSensor, useSensors, type DragEndEvent
} from 'juno-dnd'
import { TableHook, flexRender, getCoreRowModel, type ColumnDef } from 'juno-table'
import { IconButton, Table, TableBody, TableCell, TableHead, TableRow } from 'juno-mui'

type Person = { id: string; name: string }
type RowProps = { id: string; label: string; children: ReactNode }

const columns: ColumnDef<Person>[] = [{ accessorKey: 'name', header: 'Имя' }]
const initialRows: Person[] = [
  { id: 'anna', name: 'Анна' },
  { id: 'ivan', name: 'Иван' },
  { id: 'maria', name: 'Мария' }
]

const SortableRow = defineComponent(function SortableRow(
  { id, label, children }: RowProps,
  { sortable } = InitHooks({ sortable: SortableHook({ id }) })
) {
  return <TableRow ref={sortable.setNodeRef} style={{
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
    opacity: sortable.isDragging ? 0.6 : 1
  }}>
    <TableCell>
      <IconButton ref={sortable.setActivatorNodeRef} type="button"
        {...sortable.attributes} {...sortable.listeners}
        aria-label={`Переместить строку: ${label}`} sx={{ touchAction: 'none' }}>
        ↕
      </IconButton>
    </TableCell>
    {children}
  </TableRow>
})

export const ReorderableTable = defineComponent(function ReorderableTable(_props: object) {
  const [data, setData] = useState(initialRows)
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const { table } = InitHooks({
    table: TableHook({ data, columns, getRowId: row => row.id, getCoreRowModel: getCoreRowModel() })
  })
  const rows = table.getRowModel().rows

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    setData(current => {
      const from = current.findIndex(row => row.id === active.id)
      const to = current.findIndex(row => row.id === over.id)
      return from < 0 || to < 0 ? current : arrayMove(current, from, to)
    })
  }

  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
    <Table aria-label="Порядок сотрудников">
      <TableHead>
        {table.getHeaderGroups().map(group => <TableRow key={group.id}>
          <TableCell scope="col">Порядок</TableCell>
          {group.headers.map(header => <TableCell key={header.id} scope="col">
            {flexRender(header.column.columnDef.header, header.getContext())}
          </TableCell>)}
        </TableRow>)}
      </TableHead>
      <TableBody>
        <SortableContext items={rows.map(row => row.id)} strategy={verticalListSortingStrategy}>
          {rows.map(row => <SortableRow key={row.id} id={row.id} label={row.original.name}>
            {row.getVisibleCells().map(cell => <TableCell key={cell.id}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>)}
          </SortableRow>)}
        </SortableContext>
      </TableBody>
    </Table>
  </DndContext>
})
```

Drag the handle with a pointer, or focus it and press Space, use the arrow keys, and press Space again to drop. The drop handler moves items by stable row ID and updates the backing array.
