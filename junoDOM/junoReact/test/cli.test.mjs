import assert from 'node:assert/strict'
import test from 'node:test'
import { main } from '../dist/cli.js'

async function capture(args) {
  const messages = []
  const original = console.log
  console.log = message => messages.push(String(message))
  try {
    assert.equal(await main(args), 0)
  } finally {
    console.log = original
  }
  return messages.join('\n')
}

test('prints help', async () => {
  const output = await capture(['--help'])
  assert.match(output, /juno-react/)
  assert.match(output, /juno-react build/)
})

test('prints package version', async () => {
  const output = await capture(['--version'])
  assert.equal(output.trim(), '0.1.0')
})
