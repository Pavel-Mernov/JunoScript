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
