import assert from 'node:assert/strict'
import test from 'node:test'
import junoScript from '../dist/index.js'

test('compiles .jn files and registers dependencies', async () => {
  const calls = []
  const watched = []
  const plugin = junoScript({
    compile(source, options) {
      calls.push({ source, options })
      return { code: 'export const answer = 42', dependencies: ['/types/dom.jn'] }
    }
  })

  plugin.configResolved({ command: 'build' })
  const result = await plugin.transform.call(
    { addWatchFile(file) { watched.push(file) } },
    'export const answer = 42',
    '/src/main.jn?import'
  )

  assert.equal(result.code, 'export const answer = 42')
  assert.equal(calls[0].options.filename, '/src/main.jn')
  assert.equal(calls[0].options.mode, 'production')
  assert.deepEqual(watched, ['/types/dom.jn'])
})

test('ignores other file types', async () => {
  const plugin = junoScript({ compile() { throw new Error('must not run') } })
  const result = await plugin.transform.call({ addWatchFile() {} }, '', '/src/main.ts')
  assert.equal(result, null)
})

test('explains why a compiler is required', async () => {
  const plugin = junoScript()
  await assert.rejects(
    plugin.transform.call({ addWatchFile() {} }, '', '/src/main.jn'),
    /No browser compiler was configured/
  )
})
