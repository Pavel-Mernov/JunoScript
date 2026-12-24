'use strict'

const assert = require('node:assert/strict')
const { join } = require('node:path')
const { runBuiltModule } = require('../../dist/Runtime/interpreter.js')

exports.missing = undefined
exports.__junoTypes = {}
exports.hostObject = { missing: undefined }
exports.hostCall = () => undefined
exports.hostAsync = () => Promise.resolve(undefined)
exports.withCallback = callback => callback(undefined)

if (require.main === module) {
    const file = join(__dirname, 'nullInterop.jn')
    assert.throws(() => runBuiltModule('export const invalid = undefined', file), /no 'undefined' literal/)

    const result = runBuiltModule([
        "import { missing, hostObject, hostCall, hostAsync, withCallback } from './nullInterop.cjs'",
        'export const imported = missing',
        'export const member = hostObject.missing',
        'export const called = hostCall()',
        'export const callback = withCallback((value) => value)',
        'export fun awaited() =',
        '    return await hostAsync()'
    ].join('\n'), file)

    for (const key of ['imported', 'member', 'called', 'callback']) assert.equal(result[key], null, key)
    result.awaited().then(value => assert.equal(value, null)).catch(error => {
        console.error(error)
        process.exitCode = 1
    })
}
