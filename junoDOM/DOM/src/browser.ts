import type { Document, Window } from './types.js'

function browserGlobal<T>(name: 'document' | 'window'): T {
  const value = (globalThis as Record<string, unknown>)[name]
  if (value === undefined) {
    throw new Error(`juno:browser requires a browser environment: globalThis.${name} is unavailable`)
  }
  return value as T
}

/** The native document belonging to the current browser page. */
export const document = browserGlobal<Document>('document')

/** The native window belonging to the current browser page. */
export const window = browserGlobal<Window>('window')

export type { Document, Element, HTMLElement, Event, EventListener, Window } from './types.js'
