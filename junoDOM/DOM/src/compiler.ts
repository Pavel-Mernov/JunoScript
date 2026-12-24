import { parse, type Node } from 'acorn'

export interface BrowserCompileOptions {
  filename?: string
  sourcemap?: boolean
  mode?: 'development' | 'production'
}

export interface BrowserCompileResult {
  code: string
  map: null
}

// Acorn's base node type only describes the fields shared by all ESTree nodes.
type SyntaxNode = Node & Record<string, any>
type Position = 'value' | 'binding' | 'reference' | 'chain'
type Edit = { start: number; end: number; text: string }

function isNode(value: unknown): value is SyntaxNode {
  return !!value && typeof value === 'object' && 'type' in value &&
    'start' in value && 'end' in value
}

const allowedBrowserExports = new Set(['document', 'window'])

/** Compile the browser-compatible JunoScript subset to native ESM. */
export function compileForBrowser(source: string, options: BrowserCompileOptions = {}): BrowserCompileResult {
  const filename = options.filename ?? '<JunoScript>'
  let program: SyntaxNode
  try {
    program = parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true })
  } catch (error) {
    if (error instanceof SyntaxError) throw new SyntaxError(`${filename}: ${error.message}`, { cause: error })
    throw error
  }

  const edits: Edit[] = []
  function fail(node: SyntaxNode, message: string): never {
    const location = node.loc?.start
    throw new SyntaxError(`${filename}:${location?.line ?? 1}:${(location?.column ?? 0) + 1}: ${message}`)
  }

  function normalize(node: SyntaxNode, prefix = '('): void {
    edits.push({ start: node.start, end: node.start, text: prefix })
    edits.push({ start: node.end, end: node.end, text: ' ?? null)' })
  }

  // A wrapped expression can begin with "(", which would otherwise defeat ASI.
  function terminate(node: SyntaxNode): void {
    if (source[node.end - 1] !== ';') edits.push({ start: node.end, end: node.end, text: ';' })
  }

  function visit(node: SyntaxNode | null, position: Position = 'value'): void {
    if (!node) return
    const isValue = position === 'value'

    switch (node.type) {
      case 'Identifier':
        if (node.name === 'undefined') fail(node, "JunoScript has no 'undefined' literal; use 'null'")
        if (isValue) normalize(node)
        return
      case 'ThisExpression':
        if (isValue) normalize(node)
        return
      case 'ImportDeclaration':
        for (const specifier of node.specifiers) visit(specifier.local, 'binding')
        if (node.source.value !== 'juno:browser') return
        if (node.specifiers.length === 0) fail(node, "use a named import from 'juno:browser'")
        const bindings = node.specifiers.map((specifier: SyntaxNode) => {
          if (specifier.type !== 'ImportSpecifier') fail(specifier, "use a named import from 'juno:browser'")
          const name = specifier.imported.name ?? specifier.imported.value
          if (!allowedBrowserExports.has(name)) fail(specifier, `juno:browser has no runtime export '${name}'`)
          return name === specifier.local.name ? name : `${name}: ${specifier.local.name}`
        })
        edits.push({ start: node.start, end: node.end, text: `const { ${bindings.join(', ')} } = globalThis;` })
        return
      case 'ExportAllDeclaration':
      case 'ExportNamedDeclaration':
        if (node.source?.value === 'juno:browser') fail(node, "use a named import from 'juno:browser'")
        if (node.declaration) visit(node.declaration)
        return
      case 'ExportDefaultDeclaration':
        visit(node.declaration)
        if (!['FunctionDeclaration', 'ClassDeclaration'].includes(node.declaration.type)) terminate(node)
        return
      case 'ExpressionStatement':
      case 'ReturnStatement':
      case 'ThrowStatement':
        visit(node.expression ?? node.argument ?? null)
        terminate(node)
        return
      case 'VariableDeclaration':
        for (const declaration of node.declarations) visit(declaration, 'binding')
        if (isValue) terminate(node)
        return
      case 'MemberExpression':
        if (isValue) normalize(node)
        visit(node.object, position === 'chain' ? 'chain' : 'value')
        if (node.computed) visit(node.property)
        return
      case 'CallExpression':
      case 'NewExpression':
        if (isValue && node.type === 'CallExpression') normalize(node)
        visit(node.callee, position === 'chain' ? 'chain' : 'reference')
        for (const argument of node.arguments) visit(argument)
        return
      case 'ChainExpression':
        if (isValue) normalize(node)
        visit(node.expression, 'chain')
        return
      case 'TaggedTemplateExpression':
        if (isValue) normalize(node)
        visit(node.tag, 'reference')
        visit(node.quasi)
        return
      case 'MetaProperty':
        return
      case 'UnaryExpression':
        if (node.operator === 'void' && isValue) normalize(node)
        visit(node.argument, ['delete', 'typeof'].includes(node.operator) ? 'reference' : 'value')
        return
      case 'UpdateExpression':
        visit(node.argument, 'reference')
        return
      case 'AwaitExpression':
      case 'YieldExpression':
        if (isValue) normalize(node)
        visit(node.argument)
        return
      case 'AssignmentExpression':
      case 'AssignmentPattern':
        visit(node.left, 'binding')
        visit(node.right)
        return
      case 'VariableDeclarator':
        visit(node.id, 'binding')
        visit(node.init)
        return
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        visit(node.id ?? null, 'binding')
        for (const parameter of node.params) visit(parameter, 'binding')
        visit(node.body)
        return
      case 'ClassDeclaration':
      case 'ClassExpression':
        visit(node.id, 'binding')
        visit(node.superClass)
        visit(node.body)
        return
      case 'ForInStatement':
      case 'ForOfStatement':
        visit(node.left, 'binding')
        visit(node.right)
        visit(node.body)
        return
      case 'ForStatement':
        visit(node.init, node.init?.type === 'VariableDeclaration' ? 'binding' : 'value')
        visit(node.test)
        visit(node.update)
        visit(node.body)
        return
      case 'CatchClause':
        visit(node.param, 'binding')
        visit(node.body)
        return
      case 'Property':
      case 'MethodDefinition':
      case 'PropertyDefinition':
        if (node.computed) visit(node.key)
        if (isValue && node.type === 'Property' && node.shorthand) {
          if (node.value.name === 'undefined') fail(node.value, "JunoScript has no 'undefined' literal; use 'null'")
          normalize(node.value, `${node.key.name}: (`)
        } else {
          visit(node.value, position)
        }
        return
      case 'LabeledStatement':
        visit(node.body)
        return
      case 'BreakStatement':
      case 'ContinueStatement':
        return
      case 'ObjectPattern':
        for (const property of node.properties) visit(property, 'binding')
        return
      case 'ArrayPattern':
        for (const element of node.elements) visit(element, 'binding')
        return
      case 'RestElement':
        visit(node.argument, 'binding')
        return
    }

    for (const child of Object.values(node)) {
      if (isNode(child)) visit(child)
      else if (Array.isArray(child)) {
        for (const item of child) if (isNode(item)) visit(item)
      }
    }
  }

  visit(program)
  let cursor = 0
  const parts: string[] = []
  for (const { start, end, text } of edits.sort((a, b) => a.start - b.start)) {
    parts.push(source.slice(cursor, start), text)
    cursor = end
  }
  parts.push(source.slice(cursor))
  return { code: parts.join(''), map: null }
}
