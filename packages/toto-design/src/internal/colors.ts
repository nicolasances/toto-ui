/** The semantic text colors, named like tokens/semantic.json (color.text.*). A test keeps this list in step with the file. */
export const TEXT_COLOR_TOKENS = ['default', 'secondary', 'muted', 'inverse', 'inverse-muted', 'brand', 'accent', 'on-action', 'highlight', 'subtle', 'disabled', 'error'] as const

/** A semantic text color token name. The only colors an Icon accepts. */
export type TextColorToken = typeof TEXT_COLOR_TOKENS[number]

/**
 * Gives the CSS value of a text color token, as a reference to its variable.
 *
 * @param {TextColorToken} token - The text color token name.
 *
 * @returns {string} e.g. 'var(--tds-color-text-highlight)'.
 */
export function textColorVar(token: TextColorToken): string {

    return `var(--tds-color-text-${token})`
}
