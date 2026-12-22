type SourceMap = string | Record<string, unknown> | null

interface TransformResult {
  code: string
  map?: SourceMap
}

interface PluginContext {
  addWatchFile(file: string): void
}

interface HotUpdateContext {
  file: string
  modules: unknown[]
}

interface Plugin {
  name: string
  enforce?: 'pre' | 'post'
  configResolved?(config: { command: 'build' | 'serve' | string }): void
  transform?(
    this: PluginContext,
    source: string,
    id: string
  ): TransformResult | null | Promise<TransformResult | null>
  handleHotUpdate?(context: HotUpdateContext): unknown[] | void
}

export interface JunoCompileOptions {
  /** Absolute path of the module being compiled. */
  filename: string
  /** Whether Vite is producing a development or production build. */
  mode: 'development' | 'production'
  /** Generate a source map when supported by the compiler. */
  sourcemap: boolean
}

export interface JunoCompileResult {
  /** Standard browser-compatible ESM JavaScript. */
  code: string
  /** A v3 source-map object or its JSON representation. */
  map?: SourceMap
  /** Extra files watched by Vite, for example imported type declarations. */
  dependencies?: string[]
}

export type JunoCompiler = (
  source: string,
  options: JunoCompileOptions
) => JunoCompileResult | Promise<JunoCompileResult>

export interface JunoScriptPluginOptions {
  /** JN-to-browser-ESM compiler. Required until JunoScript publishes its compiler API. */
  compile?: JunoCompiler
  /** File suffixes handled by the plugin. Defaults to [`.jn`]. */
  extensions?: string[]
  /** Generate source maps. Defaults to true. */
  sourcemap?: boolean
}

function cleanId(id: string): string {
  return id.replace(/[?#].*$/, '')
}

function missingCompiler(): never {
  throw new Error(
    '[vite-plugin-junoscript] No browser compiler was configured. ' +
      'Pass { compile } to junoScript(). The compiler must return browser-compatible ESM; ' +
      '`junode --build` cannot be used because it emits a Node.js interpreter wrapper.'
  )
}

/** Compile `.jn` modules as browser ESM during Vite development and builds. */
export default function junoScript(options: JunoScriptPluginOptions = {}): Plugin {
  const extensions = options.extensions ?? ['.jn']
  const sourcemap = options.sourcemap ?? true
  let mode: JunoCompileOptions['mode'] = 'development'

  return {
    name: 'vite-plugin-junoscript',
    enforce: 'pre',

    configResolved(config) {
      mode = config.command === 'build' ? 'production' : 'development'
    },

    async transform(source, id) {
      const filename = cleanId(id)
      if (!extensions.some(extension => filename.endsWith(extension))) return null

      const compile = options.compile ?? missingCompiler
      const result = await compile(source, { filename, mode, sourcemap })
      if (!result || typeof result.code !== 'string') {
        throw new TypeError('[vite-plugin-junoscript] The compiler must return an object containing `code`.')
      }

      for (const dependency of result.dependencies ?? []) this.addWatchFile(dependency)

      return {
        code: result.code,
        map: result.map ?? null
      }
    },

    handleHotUpdate(context) {
      if (extensions.some(extension => cleanId(context.file).endsWith(extension))) {
        return context.modules
      }
    }
  }
}

export { junoScript }
