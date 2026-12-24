import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { defineHook } from 'juno-react'

export { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
export { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
export { CSS } from '@dnd-kit/utilities'

export function DraggableHook(options) {
  return defineHook(() => useDraggable(options))
}

export function DroppableHook(options) {
  return defineHook(() => useDroppable(options))
}

export function SortableHook(options) {
  return defineHook(() => useSortable(options))
}
