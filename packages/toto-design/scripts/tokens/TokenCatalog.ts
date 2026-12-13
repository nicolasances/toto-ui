import { cssVarName } from './naming.js'
import { TailwindPreset } from './TailwindPreset.js'
import { Token, TokenSet, TokenType } from './model.js'

/** A primitive token, as the docs site shows it. Apps cannot use it, so it has no CSS variable or class. */
export interface PrimitiveEntry {
    name: string            // The dotted path, e.g. 'color.cyan.800'.
    group: string           // What it is part of, e.g. 'color.cyan'.
    type: TokenType         // The token type.
    value: string           // The resolved value.
}

/** A semantic token, as the docs site shows it. */
export interface SemanticEntry extends PrimitiveEntry {
    reference?: string      // The primitive it references.
    cssVar: string          // The CSS custom property, e.g. '--tds-color-surface-card'.
    tailwindClass?: string  // The Tailwind class, if the token has one.
}

/** Everything the Tokens page of the docs site shows. */
export interface TokenCatalogData {
    primitives: PrimitiveEntry[]
    semantic: SemanticEntry[]
}

/**
 * Describes the tokens for the docs site, with the names apps use for them. Written to dist/tokens/catalog.json by the build,
 * so the site never derives a token name on its own.
 */
export class TokenCatalog {

    /**
     * Builds the catalog.
     *
     * @param {TokenSet} set - The resolved tokens.
     *
     * @returns {TokenCatalogData} The entries of both layers, in the order of the token files.
     */
    build(set: TokenSet): TokenCatalogData {

        const preset = new TailwindPreset()

        return {
            primitives: set.primitives.map(token => this.primitiveEntry(token)),
            semantic: set.semantic.map(token => this.semanticEntry(token, preset)),
        }
    }

    private primitiveEntry(token: Token): PrimitiveEntry {

        return { name: token.name, group: this.groupOf(token), type: token.type, value: token.value }
    }

    private semanticEntry(token: Token, preset: TailwindPreset): SemanticEntry {

        const tailwindClass = preset.className(token)

        return {
            ...this.primitiveEntry(token),
            ...(token.reference ? { reference: token.reference } : {}),
            cssVar: cssVarName(token.path),
            ...(tailwindClass ? { tailwindClass } : {}),
        }
    }

    /** Colors are grouped by their second path segment (use or hue), everything else by its first. */
    private groupOf(token: Token): string {

        return token.path[0] === 'color' && token.path.length > 2 ? token.path.slice(0, 2).join('.') : token.path[0]
    }
}
