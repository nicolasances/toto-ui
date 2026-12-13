import { cssVarName } from './naming.js'
import { BASE_FONT_TOKEN } from './TokenSetBuilder.js'
import { TokenSet } from './model.js'

/**
 * Writes dist/styles.css: the semantic tokens as custom properties, and the base font setup.
 */
export class CssWriter {

    /**
     * Generates the stylesheet. Only semantic tokens become variables, primitives never reach the CSS.
     *
     * @param {TokenSet} set - The resolved tokens.
     *
     * @returns {string} The content of styles.css.
     */
    write(set: TokenSet): string {

        const declarations = set.semantic.map(token => `    ${cssVarName(token.path)}: ${token.value};`)
        const baseFont = cssVarName(BASE_FONT_TOKEN.split('.'))

        return [
            '/* Generated from tokens/*.json by scripts/build-tokens.ts. Do not edit by hand. */',
            ':root {',
            ...declarations,
            '}',
            '',
            'body {',
            `    font-family: var(${baseFont});`,
            '}',
            '',
        ].join('\n')
    }
}
