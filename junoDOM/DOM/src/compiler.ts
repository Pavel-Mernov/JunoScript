export interface BrowserCompileOptions {
  filename?: string
  sourcemap?: boolean
  mode?: 'development' | 'production'
}

export interface BrowserCompileResult {
  code: string
  map: null
}

const browserImport = /(^|\n)\s*import\s*\{([^}]+)\}\s*from\s*(['"])juno:browser\3\s*;?/g
const allowedBrowserExports = new Set(['document', 'window'])

/**
 * Compile the browser-compatible JunoScript subset to native ESM.
 *
 * JunoScript intentionally shares JavaScript's expression/module syntax. This
 * first browser backend lowers the platform import and leaves that common
 * syntax intact. Juno-only declarations are rejected instead of producing
 * subtly incorrect JavaScript.
 */
export function compileForBrowser(source: string, options: BrowserCompileOptions = {}): BrowserCompileResult {
  const filename = options.filename ?? '<JunoScript>'
  let sawBrowserImport = false
  const code = source.replace(browserImport, (_match, prefix: string, names: string) => {
    sawBrowserImport = true
    const bindings = names.split(',').map(item => item.trim()).filter(Boolean).map(item => {
      const match = /^(document|window)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/.exec(item)
      if (!match || !allowedBrowserExports.has(match[1])) {
        throw new SyntaxError(`${filename}: juno:browser has no runtime export '${item}'`)
      }
      return match[2] ? `${match[1]}: ${match[2]}` : match[1]
    })
    return `${prefix}const { ${bindings.join(', ')} } = globalThis;`
  })

  if (/\b(?:type|constructor)\s+[A-Za-z_$]/.test(code)) {
    throw new SyntaxError(`${filename}: this Juno-only declaration is not supported by the browser backend yet`)
  }
  if (/\bfrom\s*(['"])juno:browser\1/.test(code) && !sawBrowserImport) {
    throw new SyntaxError(`${filename}: use a named import from 'juno:browser'`)
  }

  return { code, map: null }
}
