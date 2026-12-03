const { cpSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { dirname, join, resolve } = require('node:path')

const root = resolve(__dirname, '..')
const name = process.argv[2]
const sqlFiles = (database, driver) => [
    ...['sql.jn', `${database}TableORM.jn`].map(file => [`JunoSQL/${database}/${file}`, `dist/${database}/${file}`]),
    ...['js', 'd.ts'].flatMap(extension => [
        [`dist/JunoSQL/${database}/${driver}-native.${extension}`, `dist/${database}/${driver}-native.${extension}`],
        ...(database === 'SQLite' ? [] : [[`dist/JunoSQL/server-table.${extension}`, `dist/server-table.${extension}`]])
    ])
]
const files = {
    juno: [
        'dist/CLI', 'dist/Lexer', 'dist/Modules', 'dist/Runtime',
        'dist/types/bigint.js', 'dist/types/bigint.d.ts',
        'dist/vscode-junoscript/src/language.js', 'dist/vscode-junoscript/src/language.d.ts',
        'types', 'Modules/async.ts', 'Modules/juno-node-fs.ts', 'Modules/juno-test.jn'
    ].map(file => [file, file]),
    'juno-node': ['juno-node', 'juno-node-fs'].flatMap(module => ['js', 'd.ts'].map(extension =>
        [`dist/Modules/${module}.${extension}`, `dist/${module}.${extension}`]
    )),
    'juno-express': ['expressServer.jn', 'express-native.cjs'].map(file => [`JunoExpress/${file}`, `dist/${file}`]),
    'juno-mongodb': [['MongoDB/mongodb.jn', 'dist/mongodb.jn']],
    'juno-sqlite': sqlFiles('SQLite', 'sqlite'),
    'juno-mysql': sqlFiles('MySQL', 'mysql'),
    'juno-postgres': sqlFiles('PostgreSQL', 'postgresql')
}

if (name && !Object.hasOwn(files, name)) throw new Error(`Unknown npm workspace: ${name}`)
for (const workspace of name ? [name] : Object.keys(files)) {
    for (const [source, destination] of files[workspace]) {
        const target = join(root, 'packages', workspace, destination)
        mkdirSync(dirname(target), { recursive: true })
        const input = join(root, source)
        if (source.startsWith('JunoSQL/') && source.endsWith('.jn')) {
            const juno = readFileSync(input, 'utf8')
            writeFileSync(target, juno.replace(/(\bfrom ['"]\.{1,2}\/[^'"\r\n]+)\.ts(['"])/g, '$1.js$2'))
        } else {
            cpSync(input, target, { recursive: true })
        }
    }
}
