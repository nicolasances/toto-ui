/** Global CSS keywords that carry no value of their own. */
const GLOBAL_KEYWORDS = ['inherit', 'initial', 'unset', 'revert', 'revert-layer']

/**
 * Splits a CSS value on a separator, ignoring separators inside parentheses.
 *
 * @param {string} value - The CSS value.
 * @param {'whitespace' | 'comma'} separator - What to split on.
 *
 * @returns {string[]} The non-empty, trimmed parts.
 */
export function splitTopLevel(value: string, separator: 'whitespace' | 'comma'): string[] {

    const parts: string[] = []
    let depth = 0
    let current = ''

    for (const character of value) {

        if (character === '(') depth++
        if (character === ')') depth--

        const isSeparator = depth === 0 && (separator === 'comma' ? character === ',' : /\s/.test(character))

        if (isSeparator) {
            parts.push(current)
            current = ''
        }
        else current += character
    }

    parts.push(current)

    return parts.map(part => part.trim()).filter(part => part.length > 0)
}

/**
 * Collapses whitespace, so the same value written in different ways is counted once.
 *
 * @param {string} value - The CSS value as written.
 *
 * @returns {string} The value with runs of whitespace collapsed and every comma followed by exactly one space.
 */
export function collapseWhitespace(value: string): string {

    return value.trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ')
}

/**
 * Normalizes a value, so equal values are counted together: whitespace is collapsed and the case is lowered.
 * The case is kept when it is significant: `var()` references (custom property names are case sensitive) and font families.
 *
 * @param {string} value - The CSS value as written.
 * @param {boolean} keepCase - True when the case of the value is significant.
 *
 * @returns {string} The normalized value.
 */
export function normalizeValue(value: string, keepCase: boolean): string {

    const collapsed = collapseWhitespace(value)

    return keepCase || collapsed.includes('var(') ? collapsed : collapsed.toLowerCase()
}

/**
 * Tells whether a value is one of the global CSS keywords (`inherit`, `initial`...).
 *
 * @param {string} value - The CSS value.
 *
 * @returns {boolean} True for a global keyword.
 */
export function isGlobalKeyword(value: string): boolean {

    return GLOBAL_KEYWORDS.includes(value.trim().toLowerCase())
}

/**
 * Tells whether a value is a color literal: hex, a color function, `transparent` or `currentcolor`.
 * Named colors such as `red` are not recognised, so the audit never guesses from a bare word.
 *
 * @param {string} value - The CSS value.
 *
 * @returns {boolean} True for a color literal.
 */
export function isColorLiteral(value: string): boolean {

    return /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim()) || /^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(.*\)$/i.test(value.trim()) || /^(transparent|currentcolor)$/i.test(value.trim())
}

/** A `var()` reference found in a value. */
export interface VariableUse {
    name: string;           // The custom property name including the dashes.
    direct: boolean;        // True when the whole value is that `var()` (with or without a fallback), so the property takes the variable's value as is.
}

const WHOLE_VARIABLE = /^var\(\s*(--[\w-]+)\s*(?:,.*)?\)$/s
const ANY_VARIABLE = /var\(\s*(--[\w-]+)/g

/**
 * Finds the custom properties a CSS value refers to through `var()`, fallbacks included.
 *
 * @param {string} value - The CSS value.
 *
 * @returns {VariableUse[]} One entry per distinct name, in order of appearance.
 */
export function readVariableUses(value: string): VariableUse[] {

    const whole = WHOLE_VARIABLE.exec(value.trim())
    const names = [...new Set([...value.matchAll(ANY_VARIABLE)].map(match => match[1]))]

    return names.map(name => ({ name, direct: whole?.[1] === name }))
}

/**
 * Converts a camelCase name to kebab-case: `backgroundColor` is `background-color`.
 *
 * @param {string} name - The camelCase name.
 *
 * @returns {string} The kebab-case name.
 */
export function toKebabCase(name: string): string {

    return name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
}
