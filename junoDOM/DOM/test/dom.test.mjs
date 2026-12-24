import assert from 'node:assert/strict'
import test from 'node:test'
import { compileForBrowser } from '../dist/compiler.js'

test('lowers juno:browser imports to native browser globals', () => {
  const result = compileForBrowser("import { document, window as page } from 'juno:browser'\nexport const title = document.title")
  assert.match(result.code, /const \{ document, window: page \} = globalThis/)
  assert.match(result.code, /export const title/)
})

test('rejects unknown browser exports', () => {
  assert.throws(
    () => compileForBrowser("import { process } from 'juno:browser'"),
    /has no runtime export/
  )
})

test('rejects undefined expressions and bindings', () => {
  for (const source of ['export const value = undefined', 'const undefined = null', 'typeof undefined']) {
    assert.throws(
      () => compileForBrowser(source, { filename: 'test.jn' }),
      /test\.jn:1:\d+: JunoScript has no 'undefined' literal/
    )
  }
})

test('normalizes JavaScript values without changing receivers, writes or optional chains', async () => {
  const nativeSource = `
    export const missing = undefined
    export const host = {
      undefined: 0,
      method() { return this.undefined },
      empty() {},
      async emptyAsync() {},
      callback(fn) { return fn(undefined) }
    }
  `
  const nativeUrl = 'data:text/javascript,' + encodeURIComponent(nativeSource)
  const { code } = compileForBrowser(`
    import { missing, host } from ${JSON.stringify(nativeUrl)}
    // undefined is allowed here and in property names and strings.
    export const word = 'undefined'
    export const imported = missing
    export const field = host.absent
    export const indexed = host['absent']
    export const called = host.empty()
    export const awaited = await host.emptyAsync()
    export const callback = host.callback(value => value)
    export const chain = host.absent?.nested.deep
    export const shorthand = { missing }
    host.undefined = 3
    export const receiver = host.method()
  `)
  const result = await import('data:text/javascript,' + encodeURIComponent(code))
  for (const property of ['imported', 'field', 'indexed', 'called', 'awaited', 'callback', 'chain']) {
    assert.equal(result[property], null, property)
  }
  assert.deepEqual(result.shorthand, { missing: null })
  assert.equal(result.word, 'undefined')
  assert.equal(result.receiver, 3)
})
