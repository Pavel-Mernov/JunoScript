import type { RowData, Table, TableOptions } from '@tanstack/react-table'
import type { Hook } from 'juno-react'

export {
  createColumnHelper, flexRender, getCoreRowModel, getFilteredRowModel,
  getPaginationRowModel, getSortedRowModel
} from '@tanstack/react-table'
export type { ColumnDef, RowData, Table, TableOptions } from '@tanstack/react-table'

export function TableHook<Data extends RowData>(options: TableOptions<Data>): Hook<Table<Data>>
