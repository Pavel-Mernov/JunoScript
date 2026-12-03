export interface BigIntConstructor {
    (arg: bigint | string | number): bigint
    asIntN(bits: number, int: bigint): bigint
    asUintN(bits: number, int: bigint): bigint
}

export const BigInt: BigIntConstructor = Object.assign(
    (arg: bigint | string | number): bigint => {
        if (typeof arg !== 'bigint' && typeof arg !== 'string' && typeof arg !== 'number') {
            throw new TypeError('BigInt expects a BigInt, string, or number')
        }
        return globalThis.BigInt(arg)
    },
    {
        asIntN: globalThis.BigInt.asIntN,
        asUintN: globalThis.BigInt.asUintN
    }
)
