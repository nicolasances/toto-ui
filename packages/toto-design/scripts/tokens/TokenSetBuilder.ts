import { DuplicateTokenError, MissingRequiredTokenError, RawValueInSemanticError } from './errors.js'
import { RawToken, TokenSet } from './model.js'
import { TokenParser } from './TokenParser.js'
import { TokenResolver } from './TokenResolver.js'

const SINGLE_REFERENCE = /^\{[^{}]+\}$/

/** The token that the base font setup of styles.css depends on. */
export const BASE_FONT_TOKEN = 'fontFamily.base'

/**
 * Turns the two token files into a validated, resolved set of tokens. This is where the rules of the token format live.
 */
export class TokenSetBuilder {

    /**
     * Builds the token set.
     *
     * Rules, each one failing with an error that names the token:
     * - no token is defined twice, in either layer
     * - every semantic token is exactly one reference
     * - every reference resolves
     * - the semantic layer has the base font family token
     *
     * @param {unknown} primitivesTree - The parsed JSON of primitives.json.
     * @param {unknown} semanticTree - The parsed JSON of semantic.json.
     *
     * @returns {TokenSet} The resolved tokens, split by layer.
     */
    build(primitivesTree: unknown, semanticTree: unknown): TokenSet {

        const parser = new TokenParser()
        const rawPrimitives = parser.parse(primitivesTree, 'primitive')
        const rawSemantic = parser.parse(semanticTree, 'semantic')

        this.checkNoDuplicates([...rawPrimitives, ...rawSemantic])
        this.checkSemanticHasNoRawValues(rawSemantic)

        const resolved = new TokenResolver().resolve([...rawPrimitives, ...rawSemantic])
        const set: TokenSet = { primitives: resolved.filter(token => token.layer === 'primitive'), semantic: resolved.filter(token => token.layer === 'semantic') }

        this.checkBaseFontExists(set)

        return set
    }

    private checkNoDuplicates(tokens: RawToken[]): void {

        const seen = new Set<string>()

        for (const token of tokens) {

            if (seen.has(token.name)) throw new DuplicateTokenError(`Token ${token.name} is defined more than once.`)

            seen.add(token.name)
        }
    }

    private checkSemanticHasNoRawValues(semanticTokens: RawToken[]): void {

        for (const token of semanticTokens) {

            if (typeof token.value !== 'string' || !SINGLE_REFERENCE.test(token.value)) throw new RawValueInSemanticError(`Semantic token ${token.name} has a raw value. Semantic tokens must be a single reference to a primitive, like {color.cyan.800}.`)
        }
    }

    private checkBaseFontExists(set: TokenSet): void {

        if (!set.semantic.some(token => token.name === BASE_FONT_TOKEN)) throw new MissingRequiredTokenError(`Semantic token ${BASE_FONT_TOKEN} is required: styles.css sets it as the font of the page.`)
    }
}
