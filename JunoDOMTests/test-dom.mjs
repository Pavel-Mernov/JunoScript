import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import junoScript from '../junoDOM/vite-plugin-junoscript/dist/index.js'
import { compileForBrowser } from '../junoDOM/DOM/dist/compiler.js'
import { createTestDocument } from './test-document.mjs'

const fixtureUrl = new URL('./fixtures/render.jn', import.meta.url)

async function compileFixture() {
  const source = await readFile(fixtureUrl, 'utf8')
  const plugin = junoScript({
    compile: compileForBrowser
  })
  plugin.configResolved({ command: 'serve' })
  return plugin.transform.call(
    { addWatchFile() {} },
    source,
    `${fixtureUrl.pathname}?import`
  )
}

async function executeInTestDom(code) {
  const previous = globalThis.document
  const previousWindow = globalThis.window
  globalThis.document = createTestDocument()
  globalThis.window = { document: globalThis.document }
  try {
    const encoded = Buffer.from(code).toString('base64')
    const module = await import(`data:text/javascript;base64,${encoded}#${Date.now()}`)
    return { module, document: globalThis.document }
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
}

test('a .jn entry is transformed into executable browser ESM', async () => {
  const result = await compileFixture()
  assert.equal(typeof result.code, 'string')

  const { module } = await executeInTestDom(result.code)
  assert.equal(module.rendered, true)
  assert.equal(module.hasWindow, true)
})

test('JunoScript can query and update an existing DOM element', async () => {
  const result = await compileFixture()
  const { document } = await executeInTestDom(result.code)

  assert.equal(document.querySelector('#title').textContent, 'Hello from JunoScript')
})

test('JunoScript can create and append DOM elements', async () => {
  const result = await compileFixture()
  const { document } = await executeInTestDom(result.code)

  assert.equal(document.querySelector('#status').tagName, 'P')
  assert.equal(document.querySelector('#status').textContent, 'ready')
  assert.equal(document.body.children.length, 3)
})

test('DOM event listeners execute JunoScript callbacks', async () => {
  const result = await compileFixture()
  const { document } = await executeInTestDom(result.code)

  document.querySelector('#action').click()
  assert.equal(document.querySelector('#status').textContent, 'clicked')
})
