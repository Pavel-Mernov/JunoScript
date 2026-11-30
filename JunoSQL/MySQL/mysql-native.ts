import { createConnection, type ConnectionOptions, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise'
import type { SQLConnection } from '../server-table.js'

export async function openMySQL(options: string | ConnectionOptions): Promise<SQLConnection> {
    const config = typeof options === 'string' ? { uri: options } : { ...options }
    if (config.uri) {
        const uri = new URL(config.uri)
        for (const option of ['namedPlaceholders', 'multipleStatements', 'rowsAsArray']) uri.searchParams.delete(option)
        config.uri = uri.toString()
    }
    if (Object.hasOwn(config, 'toString') && typeof config.toString === 'function') Reflect.deleteProperty(config, 'toString')
    const connection = await createConnection({
        supportBigNumbers: true, bigNumberStrings: true, ...config,
        namedPlaceholders: false, multipleStatements: false, rowsAsArray: false
    })
    return {
        dialect: 'mysql',
        async query(text, params) {
            const values = params?.map(value => typeof value === 'bigint' ? value.toString() : value)
            const [result] = await connection.execute<RowDataPacket[] | RowDataPacket[][] | ResultSetHeader>(text, values as Parameters<typeof connection.execute>[1])
            if (Array.isArray(result)) {
                if (result.some(Array.isArray)) {
                    throw new TypeError('Multiple result sets are not supported by SQL.query')
                }
                return { rows: result as RowDataPacket[], rowCount: result.length, command: null, insertId: null }
            }
            return { rows: [], rowCount: result.affectedRows, command: null, insertId: result.insertId || null }
        },
        async close() {
            await connection.end()
            return null
        }
    }
}
