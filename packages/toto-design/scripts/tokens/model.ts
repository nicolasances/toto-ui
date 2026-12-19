/** The token types supported in v1 (W3C DTCG names). The group a token lives in tells what it is used for (spacing, radius...). */
export const TOKEN_TYPES = ['color', 'dimension', 'number', 'fontFamily', 'fontWeight', 'shadow', 'duration'] as const

export type TokenType = typeof TOKEN_TYPES[number]

export type TokenLayer = 'primitive' | 'semantic'

/** A value as written in a token file: a string (possibly with references), a number or a list of font families. */
export type RawValue = string | number | string[]

/** A token as read from a token file, with references not yet resolved. */
export interface RawToken {
    path: string[]          // The path of the token in the file, e.g. ['color', 'text', 'muted'].
    name: string            // The dotted path, e.g. 'color.text.muted'. This is how references name the token.
    type: TokenType         // The $type, own or inherited from the enclosing group.
    layer: TokenLayer       // The file the token comes from.
    value: RawValue         // The $value as written.
}

/** A token whose references are resolved. */
export interface Token {
    path: string[]          // The path of the token in the file.
    name: string            // The dotted path.
    type: TokenType         // The token type.
    layer: TokenLayer       // The file the token comes from.
    value: string           // The final value, as it is written in CSS.
    reference?: string      // The name of the token this one is entirely a reference to, e.g. 'color.cyan.800'. Absent for raw values.
}

/** All the tokens of the design system, resolved. */
export interface TokenSet {
    primitives: Token[]     // The primitive layer. Never exposed to apps.
    semantic: Token[]       // The semantic layer. The only tokens that apps and components use.
}

/** How an old semantic color token is called now. */
export interface TokenMigrationRule {
    from: string            // The old token, e.g. 'color.text.default'.
    to: string              // The token to use now, e.g. 'color.text.primary'.
    note?: string           // What changes besides the name, e.g. a different value.
}
