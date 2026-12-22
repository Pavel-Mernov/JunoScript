class TestElement {
  constructor(tagName, ownerDocument) {
    this.tagName = tagName.toUpperCase()
    this.ownerDocument = ownerDocument
    this.children = []
    this.textContent = ''
    this.id = ''
    this.listeners = new Map()
  }

  append(...children) {
    for (const child of children) {
      this.children.push(child)
      this.ownerDocument.register(child)
    }
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? []
    listeners.push(listener)
    this.listeners.set(type, listeners)
  }

  dispatchEvent(event) {
    event.target = this
    for (const listener of this.listeners.get(event.type) ?? []) listener.call(this, event)
    return true
  }

  click() {
    this.dispatchEvent({ type: 'click', target: null })
  }
}

class TestDocument {
  constructor() {
    this.elementsById = new Map()
    this.body = new TestElement('body', this)

    const title = new TestElement('h1', this)
    title.id = 'title'
    title.textContent = 'Loading'
    this.body.append(title)
  }

  createElement(tagName) {
    return new TestElement(tagName, this)
  }

  querySelector(selector) {
    if (!selector.startsWith('#')) throw new Error(`Unsupported test selector: ${selector}`)
    return this.elementsById.get(selector.slice(1)) ?? null
  }

  register(element) {
    if (element.id) this.elementsById.set(element.id, element)
    for (const child of element.children) this.register(child)
  }
}

export function createTestDocument() {
  return new TestDocument()
}
