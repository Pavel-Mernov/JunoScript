// Importing a node:test suite directly keeps it in this process. This also
// works in restricted environments where the test runner cannot spawn workers.
await import('./test-dom.mjs')
await import('./test-page.mjs')
