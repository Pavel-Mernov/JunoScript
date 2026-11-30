import { Client, type ClientConfig } from 'pg'
import type { SQLConnection, SQLResult } from '../server-table.js'

export async function openPostgreSQL(options?: string | ClientConfig | null): Promise<SQLConnection> {
    const client = new Client(options ?? undefined)
    await client.connect()
    return {
        dialect: 'postgresql',
        async query(text, params, statementName) {
            const query = { text, values: params, name: statementName, queryMode: 'extended' }
            const result = await client.query<SQLResult['rows'][number]>(query)
            return { rows: result.rows, rowCount: result.rowCount, command: result.command, insertId: null }
        },
        async close() {
            await client.end()
            return null
        }
    }
}
