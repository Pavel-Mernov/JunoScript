import { useReactTable } from '@tanstack/react-table'
import { defineHook } from 'juno-react'

export {
  createColumnHelper, flexRender, getCoreRowModel, getFilteredRowModel,
  getPaginationRowModel, getSortedRowModel
} from '@tanstack/react-table'

export function TableHook(options) {
  return defineHook(() => useReactTable(options))
}
