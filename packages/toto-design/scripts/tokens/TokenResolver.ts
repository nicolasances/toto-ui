import { BrokenReferenceError, CircularReferenceError, TypeMismatchError } from './errors.js'
import { RawToken, RawValue, Token } from './model.js'

const REFERENCE = /\{([^{}]+)\}/g
const WHOLE_VALUE_REFERENCE = /^\{([^{}]+)\}$/

/**
 * Resolves the references between tokens, including chains, and formats every value as CSS.
 */
export class TokenResolver {

    private tokensByName = new Map<string, RawToken>()
    private resolvedByName = new Map<string, string>()

    /**
     * Resolves every token.
     *
     * Rules:
     * - A reference is written {group.name} and can sit anywhere in a string value.
     * - A token that is entirely one reference must have the same type as its target.
     *
     * @param {RawToken[]} rawTokens - The tokens of both layers.
     *
     * @returns {Token[]} The tokens, in the same order, with final values.
     */
    resolve(rawTokens: RawToken[]): Token[] {

        this.tokensByName = new Map(rawTokens.map(token => [token.name, token]))
        this.resolvedByName = new Map()

        return rawTokens.map(token => ({ path: token.path, name: token.name, type: token.type, layer: token.layer, value: this.resolveToken(token, []), ...this.referenceOf(token) }))
    }

    /**
     * Resolves one token, following references. `trail` holds the tokens being resolved, to detect cycles.
     */
    private resolveToken(token: RawToken, trail: string[]): string {

        const known = this.resolvedByName.get(token.name)

        if (known !== undefined) return known
        if (trail.includes(token.name)) throw new CircularReferenceError(`Circular reference: ${[...trail, token.name].join(' -> ')}.`)

        const value = this.formatValue(token.value).replace(REFERENCE, (_, targetName: string) => this.resolveReference(token, targetName, [...trail, token.name]))

        this.resolvedByName.set(token.name, value)

        return value
    }

    /**
     * Resolves a reference made by `token` to the token called `targetName`.
     */
    private resolveReference(token: RawToken, targetName: string, trail: string[]): string {

        const target = this.tokensByName.get(targetName)

        if (!target) throw new BrokenReferenceError(`Token ${token.name} references ${targetName}, which does not exist.`)
        if (this.isWholeValueReference(token.value) && target.type !== token.type) throw new TypeMismatchError(`Token ${token.name} (${token.type}) references ${targetName}, which is a ${target.type}.`)

        return this.resolveToken(target, trail)
    }

    /** The `reference` field of a token that is entirely one reference, nothing otherwise. */
    private referenceOf(token: RawToken): { reference?: string } {

        const target = typeof token.value === 'string' ? WHOLE_VALUE_REFERENCE.exec(token.value)?.[1] : undefined

        return target ? { reference: target } : {}
    }

    private isWholeValueReference(value: RawValue): boolean {

        return typeof value === 'string' && WHOLE_VALUE_REFERENCE.test(value)
    }

    /**
     * Writes a raw value the way CSS wants it. Font family lists are comma separated, with names that contain spaces quoted.
     */
    private formatValue(value: RawValue): string {

        if (Array.isArray(value)) return value.map(family => (/\s/.test(family) && !family.startsWith('{') ? `"${family}"` : family)).join(', ')

        return String(value)
    }
}
