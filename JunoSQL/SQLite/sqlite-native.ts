import { DatabaseSync, type SQLInputValue, type SQLOutputValue } from 'node:sqlite'

function quoteIdentifier(name: string): string {
    if (!name.trim() || name.includes('\0')) {
        throw new TypeError('SQL identifiers must be non-empty and cannot contain NUL')
    }
    return '"' + name.replaceAll('"', '""') + '"'
}

export type SQLTableHandle = {
    db: DatabaseSync
    table: string
    columns: string
    keys: ReadonlySet<string>
}

export function openSQLTable(tableName: string, databasePath: string, keys: (string | number)[]): SQLTableHandle {
    const table = quoteIdentifier(tableName)
    if (keys.length === 0) throw new TypeError('SQLTable requires at least one column')
    const names = keys.map(String)
    const columns = names.map(name => quoteIdentifier(name) + (name === 'primaryKey' ? ' PRIMARY KEY NOT NULL' : '')).join(', ')
    return { db: new DatabaseSync(databasePath), table, columns, keys: new Set(names) }
}

export async function createSQLTable({ db, table, columns }: SQLTableHandle): Promise<null> {
    db.exec(`CREATE TABLE IF NOT EXISTS ${table} (${columns})`)
    return null
}

export async function dropSQLTable({ db, table }: SQLTableHandle): Promise<null> {
    db.exec(`DROP TABLE IF EXISTS ${table}`)
    return null
}

type Field = string | number
export type SQLRow = Record<string, SQLOutputValue>

export function openSQLDatabase(path: string): DatabaseSync {
    return new DatabaseSync(path)
}

export function querySQLDatabase(db: DatabaseSync, queryText: string, queryParams?: readonly unknown[] | null): SQLRow[] {
    const statement = db.prepare(queryText)
    const params = (queryParams ?? []).map(sqlValue)
    if (statement.columns().length > 0) return statement.all(...params).map(row => ({ ...row }))
    statement.run(...params)
    return []
}

export function closeSQLDatabase(db: DatabaseSync): null {
    db.close()
    return null
}

let memoryDatabase: DatabaseSync | undefined

export function queryMemoryDatabase(queryText: string, queryParams?: readonly unknown[] | null): SQLRow[] {
    memoryDatabase ??= openSQLDatabase(':memory:')
    return querySQLDatabase(memoryDatabase, queryText, queryParams)
}

export function closeMemoryDatabase(): null {
    memoryDatabase?.close()
    memoryDatabase = undefined
    return null
}

function column(handle: SQLTableHandle, field: Field): string {
    const name = String(field)
    if (!handle.keys.has(name)) throw new TypeError(`Unknown SQLite column '${name}'`)
    return quoteIdentifier(name)
}

function primaryKeyFilter(handle: SQLTableHandle, values: SQLInputValue[]) {
    const key = column(handle, 'primaryKey')
    return {
        clause: values.length ? ` WHERE ${key} IN (${values.map(() => '?').join(', ')})` : ' WHERE 0',
        values
    }
}

type RowPredicate = (row: SQLRow) => boolean
type SelectOptions = { where?: RowPredicate | null; fields?: Field | readonly Field[] | null }
type DeleteOptions = { where: '*' | RowPredicate }
type UpdateOptions = { where: RowPredicate; newObject: Record<string, unknown> }

function readRows(handle: SQLTableHandle, columns: string): SQLRow[] {
    return handle.db.prepare(`SELECT ${columns} FROM ${handle.table}`).all().map(row => ({ ...row }))
}

function matchesWhere(where: RowPredicate, row: SQLRow): boolean {
    const result = where({ ...row })
    if (typeof result !== 'boolean') throw new TypeError('SQLite where callback must return a boolean')
    return result
}

function matchingPrimaryKeys(handle: SQLTableHandle, where: RowPredicate): SQLInputValue[] {
    return readRows(handle, '*').filter(row => matchesWhere(where, row)).map(row => row.primaryKey)
}

export async function selectSQLRows(handle: SQLTableHandle, options?: SelectOptions | null): Promise<SQLRow[]> {
    const { where, fields } = options ?? {}
    const selected = fields == null || fields === '*' ? [] : Array.isArray(fields) ? fields : [fields as Field]
    const columns = selected.length ? selected.map(field => column(handle, field)).join(', ') : '*'
    let rows = readRows(handle, where ? '*' : columns)
    if (where) {
        rows = rows.filter(row => matchesWhere(where, row))
        if (selected.length) rows = rows.map(row => Object.fromEntries(selected.map(field => [field, row[field]])))
    }
    return rows
}

function sqlValue(value: unknown): SQLInputValue {
    if (value == null || typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') return value ?? null
    if (typeof value === 'boolean') return Number(value)
    if (value instanceof Date) return value.toISOString()
    if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
    if (typeof value === 'object') return JSON.stringify(value)
    throw new TypeError('Unsupported SQLite value')
}

export async function updateSQLRows(handle: SQLTableHandle, { where, newObject }: UpdateOptions): Promise<null> {
    if (typeof where !== 'function') throw new TypeError('SQLite update requires a where callback')
    const entries = Object.entries(newObject).filter(([, value]) => typeof value !== 'function')
    if (!entries.length) return null
    const assignments = entries.map(([field]) => `${column(handle, field)} = ?`).join(', ')
    const ids = matchingPrimaryKeys(handle, where)
    if (!ids.length) return null
    const filter = primaryKeyFilter(handle, ids)
    const values = entries.map(([, value]) => sqlValue(value))
    handle.db.prepare(`UPDATE ${handle.table} SET ${assignments}${filter.clause}`).run(...values, ...filter.values)
    return null
}

export async function deleteSQLRows(handle: SQLTableHandle, options: DeleteOptions): Promise<null> {
    const where = options?.where
    if (where === '*') {
        handle.db.exec(`DELETE FROM ${handle.table}`)
        return null
    }
    if (typeof where !== 'function') throw new TypeError("SQLite delete requires where: '*' or a callback")
    const ids = matchingPrimaryKeys(handle, where)
    if (!ids.length) return null
    const filter = primaryKeyFilter(handle, ids)
    handle.db.prepare(`DELETE FROM ${handle.table}${filter.clause}`).run(...filter.values)
    return null
}

export function closeSQLTable({ db }: SQLTableHandle): void {
    db.close()
}
