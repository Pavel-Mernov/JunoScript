import { Buffer as NodeBuffer } from 'node:buffer'

export type Encoding = BufferEncoding
export const encodings = ['utf8', 'utf-8', 'utf16le', 'utf-16le', 'ucs2', 'ucs-2', 'ascii', 'latin1', 'binary', 'base64', 'base64url', 'hex'] as const

function createUint8Array(input: number | ArrayLike<number> | ArrayBufferLike = 0, byteOffset?: number, length?: number): Uint8Array {
    if (typeof input === 'number') return new Uint8Array(input)
    if (input instanceof ArrayBuffer || input instanceof SharedArrayBuffer) return new Uint8Array(input, byteOffset, length)
    return new Uint8Array(input)
}

function bufferFrom<T>(input: T, encoding: Encoding = 'utf8'): NodeBuffer {
    if (typeof input === 'string') return NodeBuffer.from(input, encoding)
    if (input instanceof ArrayBuffer || input instanceof SharedArrayBuffer) return NodeBuffer.from(input)
    if (Array.isArray(input) || input instanceof Uint8Array) return NodeBuffer.from(input)
    if (input !== null && typeof input === 'object' && 'length' in input && typeof input.length === 'number') {
        return NodeBuffer.from(input as ArrayLike<number>)
    }
    if (!['utf8', 'utf-8', 'utf16le', 'utf-16le', 'ucs2', 'ucs-2', 'ascii', 'latin1', 'binary'].includes(encoding)) {
        throw new TypeError('Serializing a value to Buffer requires a text encoding')
    }
    const json = JSON.stringify(input)
    if (json === undefined) throw new TypeError('Buffer.from requires bytes, text, or a JSON-serializable value')
    return NodeBuffer.from(json, encoding)
}

export const Uint8ArrayConstructor = Object.assign(createUint8Array, {
    from: (input: ArrayLike<number>) => Uint8Array.from(input),
    of: (...bytes: number[]) => Uint8Array.of(...bytes)
})

export const BufferConstructor = Object.assign(
    (input: number | string | ArrayLike<number> = 0, encoding?: Encoding) =>
        typeof input === 'number' ? NodeBuffer.alloc(input) : bufferFrom(input, encoding),
    { from: bufferFrom, alloc: NodeBuffer.alloc, isBuffer: NodeBuffer.isBuffer }
)
