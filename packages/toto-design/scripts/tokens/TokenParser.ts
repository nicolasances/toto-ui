import { MalformedTokenError, UnknownTypeError } from './errors.js'
import { RawToken, RawValue, TOKEN_TYPES, TokenLayer, TokenType } from './model.js'

/**
 * Reads a token file in W3C Design Tokens (DTCG) format and flattens it into a list of tokens.
 */
export class TokenParser {

    /**
     * Flattens a token tree. Groups can declare a $type that their tokens inherit.
     *
     * @param {unknown} tree - The parsed JSON of a token file.
     * @param {TokenLayer} layer - The layer the file belongs to.
     *
     * @returns {RawToken[]} The tokens, in file order, with references unresolved.
     */
    parse(tree: unknown, layer: TokenLayer): RawToken[] {

        return this.parseGroup(tree as Record<string, unknown>, [], undefined, layer)
    }

    /**
     * Walks a group: tokens (nodes with $value) become tokens, any other object is a nested group.
     */
    private parseGroup(group: Record<string, unknown>, path: string[], inheritedType: string | undefined, layer: TokenLayer): RawToken[] {

        const type = typeof group.$type === 'string' ? group.$type : inheritedType
        const tokens: RawToken[] = []

        for (const [key, node] of Object.entries(group)) {

            if (key.startsWith('$') || typeof node !== 'object' || node === null) continue

            const child = node as Record<string, unknown>
            const childPath = [...path, key]

            if ('$value' in child) tokens.push(this.toToken(child, childPath, type, layer))
            else tokens.push(...this.parseGroup(child, childPath, type, layer))
        }

        return tokens
    }

    /**
     * Builds a token from a node that has a $value, checking its type.
     */
    private toToken(node: Record<string, unknown>, path: string[], inheritedType: string | undefined, layer: TokenLayer): RawToken {

        const name = path.join('.')
        const type = typeof node.$type === 'string' ? node.$type : inheritedType

        if (!type) throw new MalformedTokenError(`Token ${name} has no $type, and no enclosing group declares one.`)
        if (!(TOKEN_TYPES as readonly string[]).includes(type)) throw new UnknownTypeError(`Token ${name} has unknown $type "${type}". Supported types: ${TOKEN_TYPES.join(', ')}.`)
        if (!this.isRawValue(node.$value)) throw new MalformedTokenError(`Token ${name} has a $value that is not a string, a number or a list of strings.`)

        return { path, name, type: type as TokenType, layer, value: node.$value }
    }

    /**
     * Tells whether a $value is one of the supported shapes.
     */
    private isRawValue(value: unknown): value is RawValue {

        return typeof value === 'string' || typeof value === 'number' || (Array.isArray(value) && value.every(item => typeof item === 'string'))
    }
}
