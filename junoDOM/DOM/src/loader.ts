import { compileForBrowser } from './compiler.js'

export interface JunoScriptLoaderOptions {
  selector?: string
  baseUrl?: string
}

/** Compile and execute one JunoScript source string in the current page. */
export async function executeJunoScript(source: string, filename = '<inline.jn>'): Promise<Record<string, unknown>> {
  const { code } = compileForBrowser(source, { filename })
  const annotated = `${code}\n//# sourceURL=${filename.replace(/[\r\n]/g, '')}`
  const blob = new Blob([annotated], { type: 'text/javascript' })
  const url = URL.createObjectURL(blob)
  try {
    return await import(/* @vite-ignore */ url) as Record<string, unknown>
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Execute all `<script type="text/junoscript">` elements in document order. */
export async function runJunoScripts(options: JunoScriptLoaderOptions = {}): Promise<void> {
  const selector = options.selector ?? 'script[type="text/junoscript"]'
  const scripts = Array.from(globalThis.document.querySelectorAll<HTMLScriptElement>(selector))
  for (const script of scripts) {
    if (script.src) {
      const response = await fetch(script.src)
      if (!response.ok) throw new Error(`Unable to load JunoScript '${script.src}': HTTP ${response.status}`)
      await executeJunoScript(await response.text(), script.src)
    } else {
      await executeJunoScript(script.textContent ?? '', options.baseUrl ?? globalThis.location.href)
    }
  }
}
