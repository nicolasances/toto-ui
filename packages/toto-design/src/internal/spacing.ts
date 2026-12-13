/** The semantic spacing tokens, named like tokens/semantic.json (spacing.*). A test keeps this list in step with the file. */
export const SPACING_TOKENS = ['0', 'px', '0-5', '1', '1-5', '2', '2-5', '3', '3-5', '4', '5', '6', '7', '8', '10', '12', '14', '16'] as const

/** A semantic spacing token name. The only values a gap accepts. */
export type SpacingToken = typeof SPACING_TOKENS[number]

/**
 * Gives the CSS value of a spacing token, as a reference to its variable.
 *
 * @param {SpacingToken} token - The spacing token name.
 *
 * @returns {string} e.g. 'var(--tds-spacing-4)'.
 */
export function spacingVar(token: SpacingToken): string {

    return `var(--tds-spacing-${token})`
}
