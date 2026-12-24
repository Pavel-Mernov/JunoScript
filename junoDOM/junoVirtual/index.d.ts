import type { Virtualizer, VirtualizerOptions } from '@tanstack/react-virtual'
import type { Hook } from 'juno-react'

export type { VirtualItem, Virtualizer, VirtualizerOptions } from '@tanstack/react-virtual'

export function VirtualizerHook<ScrollElement extends Element, ItemElement extends Element = Element>(
  options: Partial<VirtualizerOptions<ScrollElement, ItemElement>> &
    Pick<VirtualizerOptions<ScrollElement, ItemElement>, 'count' | 'getScrollElement' | 'estimateSize'>
): Hook<Virtualizer<ScrollElement, ItemElement>>
