import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runJunoScripts } from '../junoDOM/DOM/dist/loader.js'
import { createTestDocument } from './test-document.mjs'

const page = new URL('./fixtures/page.html', import.meta.url)
const external = new URL('./page.jn', page)

test('page loader runs inline and external JN scripts in document order', async (t) => {
  const html = await readFile(page, 'utf8')
  const scripts = Array.from(
    html.matchAll(/<script type="text\/junoscript"(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g),
    ([, src, textContent]) => ({ src: src ? new URL(src, page).href : '', textContent })
  )
  assert.equal(scripts.length, 3)

  const document = createTestDocument()
  document.querySelectorAll = selector => {
    assert.equal(selector, 'script[type="text/junoscript"]')
    return scripts
  }
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  Object.defineProperty(globalThis, 'document', { configurable: true, value: document })
  t.after(() => {
    if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument)
    else delete globalThis.document
  })

  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, external.href)
    return new Response(await readFile(external, 'utf8'))
  })
  // Node cannot import blob URLs. Import the same source through data URLs.
  const NativeBlob = globalThis.Blob
  globalThis.Blob = class TestBlob extends NativeBlob {
    constructor(parts, options) {
      super(parts, options)
      this.source = parts.join('')
    }
  }
  t.after(() => { globalThis.Blob = NativeBlob })
  const urls = new Set()
  let nextId = 0
  t.mock.method(URL, 'createObjectURL', blob => {
    const url = `data:text/javascript,${encodeURIComponent(blob.source)}#page-${nextId++}`
    urls.add(url)
    return url
  })
  t.mock.method(URL, 'revokeObjectURL', url => urls.delete(url))

  await runJunoScripts({ baseUrl: page.href })
  assert.equal(document.querySelector('#title').textContent, 'Inline → external → done')
  assert.equal(fetch.mock.callCount(), 1)
  assert.equal(urls.size, 0)
})
