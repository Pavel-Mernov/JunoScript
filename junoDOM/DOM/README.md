# JunoScript DOM

Browser runtime and the first JN-to-browser-ESM backend.

```jn
import { document, window } from 'juno:browser'

const title = document.querySelector('#title')
title.textContent = 'Hello from JunoScript'
```

## Direct browser execution

Load the small JavaScript bootstrap as a normal module and point it at `.jn` scripts:

```html
<script type="text/junoscript" src="/src/main.jn"></script>
<script type="module">
  import { runJunoScripts } from '@junoscript/juno-dom'
  await runJunoScripts()
</script>
```

The development server must serve `.jn` files with any textual MIME type. The loader fetches, compiles, and executes them as browser modules.

## Compiler scope

The current backend supports JunoScript's JavaScript-compatible module and expression subset plus named imports from `juno:browser`. It rejects Juno-only `type` and `constructor` declarations until AST code generation for those constructs is implemented.

Use `null` for missing values. The compiler rejects `undefined` as an expression or binding name and normalizes missing JavaScript values when JunoScript reads them. JavaScript properties may still be named `undefined`.
