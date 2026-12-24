# vite-plugin-junoscript

Vite integration for compiling `.jn` modules to browser-compatible ES modules.

The current JunoScript `junode --build` command emits a Node.js interpreter wrapper, not browser JavaScript. For that reason this plugin accepts an explicit compiler function and never silently ships Node-only code to the browser.

## Installation

```sh
npm install -D vite vite-plugin-junoscript
```

## Configuration

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import junoScript from 'vite-plugin-junoscript'
import { compileForBrowser } from '@junoscript/juno-dom/compiler'

export default defineConfig({
  plugins: [
    junoScript({
      compile: (source, options) => compileForBrowser(source, options)
    })
  ]
})
```

The compiler must return standard ESM:

```ts
type JunoCompiler = (source: string, options: {
  filename: string
  mode: 'development' | 'production'
  sourcemap: boolean
}) => {
  code: string
  map?: object | string
  dependencies?: string[]
} | Promise<{
  code: string
  map?: object | string
  dependencies?: string[]
}>
```

Then a JunoScript entry can be referenced directly:

```html
<script type="module" src="/src/main.jn"></script>
```

Run Vite as usual:

```sh
npm run dev
```

## Current boundary

This package provides Vite module transformation, source-map forwarding, watched compiler dependencies, and hot updates. A JN-to-browser-ESM compiler is still required. Once JunoScript exposes such a compiler, it can become the plugin's default without changing projects that already use this API.
