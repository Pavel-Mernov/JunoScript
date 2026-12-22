# JunoDOM tests

These tests define the browser contract for `.jn` modules transformed by `vite-plugin-junoscript`:

- transform a `.jn` entry into browser ESM;
- access `document` and update an existing element;
- create and append elements;
- attach and execute DOM event listeners.

Run them from the repository root:

```sh
npm run test:dom
```

The fixture is compiled by `junoDOM/DOM` and imports native browser globals from `juno:browser`.
