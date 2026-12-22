/** A deliberately small, structurally typed DOM surface for JunoScript. */
export interface Event {
  readonly type: string
  readonly target: Element | null
  readonly currentTarget: Element | null
  readonly defaultPrevented: boolean
  preventDefault(): void
  stopPropagation(): void
}

export type EventListener = (event: Event) => void

export interface Element {
  readonly tagName: string
  id: string
  textContent: string | null
  innerHTML: string
  className: string
  readonly children: readonly Element[]
  querySelector(selector: string): Element | null
  querySelectorAll(selector: string): readonly Element[]
  append(...nodes: (Element | string)[]): void
  remove(): void
  setAttribute(name: string, value: string): void
  getAttribute(name: string): string | null
  addEventListener(type: string, listener: EventListener): void
  removeEventListener(type: string, listener: EventListener): void
  dispatchEvent(event: Event): boolean
}

export interface HTMLElement extends Element {
  title: string
  hidden: boolean
  style: Record<string, string>
  click(): void
  focus(): void
}

export interface Document {
  readonly body: HTMLElement
  readonly head: HTMLElement
  readonly documentElement: HTMLElement
  readonly readyState: string
  title: string
  createElement(tagName: string): HTMLElement
  querySelector(selector: string): Element | null
  querySelectorAll(selector: string): readonly Element[]
  getElementById(id: string): HTMLElement | null
  addEventListener(type: string, listener: EventListener): void
  removeEventListener(type: string, listener: EventListener): void
}

export interface Window {
  readonly document: Document
  readonly location: { href: string; pathname: string; search: string; hash: string }
  readonly navigator: { readonly userAgent: string }
  setTimeout(callback: () => void, delay?: number): number
  clearTimeout(handle: number): void
  requestAnimationFrame(callback: (time: number) => void): number
  cancelAnimationFrame(handle: number): void
  addEventListener(type: string, listener: EventListener): void
  removeEventListener(type: string, listener: EventListener): void
}
