import type { useDraggable, useDroppable } from '@dnd-kit/core'
import type { useSortable } from '@dnd-kit/sortable'
import type { Hook } from 'juno-react'

export { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
export { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
export type { DragEndEvent } from '@dnd-kit/core'
export { CSS } from '@dnd-kit/utilities'

export function DraggableHook(options: Parameters<typeof useDraggable>[0]): Hook<ReturnType<typeof useDraggable>>
export function DroppableHook(options: Parameters<typeof useDroppable>[0]): Hook<ReturnType<typeof useDroppable>>
export function SortableHook(options: Parameters<typeof useSortable>[0]): Hook<ReturnType<typeof useSortable>>
