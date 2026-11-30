export type SQLRow = Record<string, unknown>
export type SQLResult = {
    rows: SQLRow[]
    rowCount: number | null
    insertId: number | string | bigint | null
    command: string | null
}

export type SQLConnection = {
    dialect: 'postgresql' | 'mysql'
    query(text: string, params?: unknown[], statementName?: string): Promise<SQLResult>
    close(): Promise<null>
}

export function queryServerDatabase(db: SQLConnection, text: string, params?: unknown[] | null, statementName?: string | null): Promise<SQLResult> {
    return db.query(text, params ?? undefined, statementName ?? undefined)
}

export function closeServerDatabase(db: SQLConnection): Promise<null> {
    return db.close()
}

type Column = { type: string; nullable?: boolean; primaryKey?: boolean }
type Table = { db: SQLConnection; name: string; columns: ReadonlyMap<string, Column> }
type Filter = Record<string, Record<string, unknown>>

const postgresType = /^(?:(?:smallint|integer|bigint|smallserial|serial|bigserial|real|double precision|boolean|text|bytea|uuid|jsonb?|date|time|timestamp|timestamptz|interval|inet|cidr)(?:\[\])?|(?:varchar|char)(?:\([1-9]\d*\))?(?:\[\])?|(?:numeric|decimal)(?:\([1-9]\d*(?:,\s*\d+)?\))?(?:\[\])?)$/i
const mysqlType = /^(?:(?:tinyint|smallint|mediumint|int|integer|bigint|float|double)(?: unsigned)?|(?:decimal|numeric)(?:\([1-9]\d*(?:,\s*\d+)?\))?(?: unsigned)?|(?:varbinary|varchar|binary|char)\([1-9]\d*\)|boolean|(?:tiny|medium|long)?(?:text|blob)|json|date|year|(?:time|datetime|timestamp)(?:\([0-6]\))?)$/i

function identifier(db: SQLConnection, name: string): string {
    if (!name.trim() || name.includes('\0')) throw new TypeError('Invalid SQL identifier')
    const quote = db.dialect === 'postgresql' ? '"' : '`'
    return quote + name.replaceAll(quote, quote + quote) + quote
}

function entries(record: SQLRow) {
    return Object.entries(record).filter(([key, value]) => key !== 'toString' || typeof value !== 'function')
}

export function openServerTable(db: SQLConnection, table: string, schema: Record<string, Column>, namespace?: string | null): Table {
    const columns = new Map(entries(schema) as [string, Column][])
    if (!columns.size) throw new TypeError('A table needs at least one column')
    const allowed = db.dialect === 'postgresql' ? postgresType : mysqlType
    for (const [name, column] of columns) {
        identifier(db, name)
        if (typeof column?.type !== 'string' || !allowed.test(column.type) || column.type !== column.type.trim()) {
            throw new TypeError(`Unsupported SQL type for column '${name}'`)
        }
    }
    const name = [namespace, table].filter((part): part is string => part != null).map(part => identifier(db, part)).join('.')
    return { db, name, columns }
}

function columnName(table: Table, name: string): string {
    if (!table.columns.has(name)) throw new TypeError(`Unknown SQL column '${name}'`)
    return identifier(table.db, name)
}

function placeholder(table: Table, params: unknown[], value: unknown): string {
    params.push(value)
    return table.db.dialect === 'postgresql' ? `$${params.length}` : '?'
}

function whereClause(table: Table, params: unknown[], filter: Filter | '*' | null | undefined, required: boolean): string {
    if (filter === '*') return ''
    const conditions: string[] = []
    for (const [key, operators] of entries(filter ?? {})) {
        const field = columnName(table, key)
        if (!operators || typeof operators !== 'object' || Array.isArray(operators)) throw new TypeError('Expected an operator object')
        for (const [op, value] of entries(operators as SQLRow)) {
            if (op === 'isNull') {
                if (typeof value !== 'boolean') throw new TypeError('isNull requires a boolean')
                conditions.push(`${field} IS ${value ? '' : 'NOT '}NULL`)
            } else if (op === 'in' || op === 'notIn') {
                if (!Array.isArray(value)) throw new TypeError(`${op} requires an array`)
                if (required && op === 'notIn' && !value.length) throw new TypeError('Empty notIn is not a mutation filter')
                conditions.push(value.length
                    ? `${field} ${op === 'in' ? 'IN' : 'NOT IN'} (${value.map(item => placeholder(table, params, item)).join(', ')})`
                    : op === 'in' ? '1 = 0' : '1 = 1')
            } else if (['=', '!=', '<', '<=', '>', '>=', 'like'].includes(op) || (op === 'ilike' && table.db.dialect === 'postgresql')) {
                if (value == null && (op === '=' || op === '!=')) conditions.push(`${field} IS ${op === '!=' ? 'NOT ' : ''}NULL`)
                else conditions.push(`${field} ${op.toUpperCase()} ${placeholder(table, params, value)}`)
            } else throw new TypeError(`Unsupported SQL operator '${op}'`)
        }
    }
    if (!conditions.length && required) throw new TypeError("Specify a non-empty filter or use '*' explicitly")
    return conditions.length ? ' WHERE ' + conditions.join(' AND ') : ''
}

export function createServerTable(table: Table): Promise<SQLResult> {
    const primary: string[] = []
    const columns = [...table.columns].map(([name, column]) => {
        const quoted = columnName(table, name)
        if (column.primaryKey) primary.push(quoted)
        return `${quoted} ${column.type}${column.nullable && !column.primaryKey ? '' : ' NOT NULL'}`
    })
    if (primary.length) columns.push(`PRIMARY KEY (${primary.join(', ')})`)
    return table.db.query(`CREATE TABLE IF NOT EXISTS ${table.name} (${columns.join(', ')})`)
}

export function dropServerTable(table: Table): Promise<SQLResult> {
    return table.db.query(`DROP TABLE IF EXISTS ${table.name}`)
}

export function insertServerRows(table: Table, rows: SQLRow | SQLRow[]): Promise<SQLResult> {
    const records = Array.isArray(rows) ? rows : [rows]
    const keys = Object.keys(Object.fromEntries(entries(records[0] ?? {})))
    if (!keys.length) throw new TypeError('Insert requires a non-empty row')
    const columns = keys.map(key => columnName(table, key))
    const params: unknown[] = []
    const values = records.map(record => {
        const fields = new Map(entries(record))
        if (fields.size !== keys.length || !keys.every(key => fields.has(key))) throw new TypeError('Insert rows must have the same columns')
        return `(${keys.map(key => placeholder(table, params, fields.get(key))).join(', ')})`
    })
    return table.db.query(`INSERT INTO ${table.name} (${columns.join(', ')}) VALUES ${values.join(', ')}`, params)
}

export async function selectServerRows(table: Table, options?: { where?: Filter; fields?: string | string[] } | null): Promise<SQLRow[]> {
    const fields = options?.fields
    const columns = fields == null || fields === '*' ? '*' : (Array.isArray(fields) ? fields : [fields]).map(key => columnName(table, key)).join(', ')
    if (!columns) throw new TypeError('Select requires at least one field')
    const params: unknown[] = []
    const where = whereClause(table, params, options?.where, false)
    return (await table.db.query(`SELECT ${columns} FROM ${table.name}${where}`, params)).rows
}

export function updateServerRows(table: Table, options: { where: Filter | '*'; newObject: SQLRow }): Promise<SQLResult> {
    const params: unknown[] = []
    const assignments = entries(options.newObject).map(([key, value]) => `${columnName(table, key)} = ${placeholder(table, params, value)}`)
    if (!assignments.length) throw new TypeError('Update requires a non-empty patch')
    const where = whereClause(table, params, options.where, true)
    return table.db.query(`UPDATE ${table.name} SET ${assignments.join(', ')}${where}`, params)
}

export function deleteServerRows(table: Table, options: { where: Filter | '*' }): Promise<SQLResult> {
    const params: unknown[] = []
    const where = whereClause(table, params, options.where, true)
    return table.db.query(`DELETE FROM ${table.name}${where}`, params)
}
