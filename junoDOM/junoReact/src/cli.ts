#!/usr/bin/env node

import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const commands = new Set(['dev', 'build', 'preview'])

async function version(): Promise<string> {
  const packageFile = new URL('../package.json', import.meta.url)
  const contents = await readFile(packageFile, 'utf8')
  return (JSON.parse(contents) as { version: string }).version
}

function help(): void {
  console.log(`juno-react - run a JunoScript React project with Vite

Usage:
  juno-react [dev] [vite options]
  juno-react build [vite options]
  juno-react preview [vite options]

Options:
  -h, --help       Show this help
  -v, --version    Show the installed version

Vite must be installed in the current project.`)
}

export async function main(args: string[]): Promise<number> {
  if (args.includes('--help') || args.includes('-h')) {
    help()
    return 0
  }
  if (args.includes('--version') || args.includes('-v')) {
    console.log(await version())
    return 0
  }

  const command = commands.has(args[0] ?? '') ? args.shift()! : 'dev'
  let vite: string
  try {
    vite = require.resolve('vite/bin/vite.js', { paths: [process.cwd()] })
  } catch {
    console.error('[juno-react] Vite is not installed. Run: npm install -D vite')
    return 1
  }

  return await new Promise<number>((resolve, reject) => {
    const child = spawn(process.execPath, [vite, command, ...args], { stdio: 'inherit' })
    child.once('error', reject)
    child.once('exit', (code, signal) => {
      if (signal) return resolve(1)
      resolve(code ?? 1)
    })
  })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).then(
    code => { process.exitCode = code },
    error => {
      console.error(error instanceof Error ? error.message : error)
      process.exitCode = 1
    }
  )
}
