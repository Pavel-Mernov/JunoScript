#!/usr/bin/env node
import { runFile } from '../Runtime/interpreter.js'
import { buildJunoFile } from './build-juno.js'

const args = process.argv.slice(2)
const build = args[0] === '--build'
const [command, firstBuildArgument] = args
const help = build ? firstBuildArgument : command
const usage = 'Usage:\n  junode <file.jn> [args...]\n  junode --build [--ts] <filename> [-o <outputfilename>]'
if (!help || help === '--help' || help === '-h') {
    console.log(usage)
    process.exit(help ? 0 : 2)
}

try {
    if (build) {
        let file: string | undefined
        let outFile: string | undefined
        let target: 'js' | 'ts' | undefined
        for (let index = 1; index < args.length; index++) {
            const arg = args[index]
            if (arg === '--ts' || arg === '--target') {
                const format = arg === '--ts' ? 'ts' : args[++index]
                if (format !== 'js' && format !== 'ts') throw new Error("--target must be 'js' or 'ts'")
                if (target && target !== format) throw new Error('Conflicting build targets')
                target = format
            } else if (arg === '-o' || arg === '--out') {
                const path = args[++index]
                if (!path || path.startsWith('-')) throw new Error(`${arg} requires an output filename`)
                if (outFile !== undefined) throw new Error('Specify only one output filename')
                outFile = path
            } else if (arg.startsWith('-')) {
                throw new Error(`Unknown build option: ${arg}`)
            } else {
                if (file) throw new Error('Specify only one input filename')
                file = arg
            }
        }
        if (!file) throw new Error('Missing input filename')
        const output = buildJunoFile(file, { outFile, target })
        console.log(output)
    } else runFile(command)
} catch (error) {
    console.error(error instanceof Error ? error.stack ?? error.message : error)
    process.exitCode = 1
}
