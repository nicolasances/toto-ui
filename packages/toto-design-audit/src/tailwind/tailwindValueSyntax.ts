const OPAQUE_RGB = /rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[/,]\s*(?:1|1\.0+|100%)\s*)?\)/gi

/**
 * Writes every opaque `rgb()` color of a value as hex, so `rgb(21 94 117 / 1)` and `#155e75` are one value.
 * A color with an alpha below 1 is left as written.
 *
 * @param {string} value - The CSS value.
 *
 * @returns {string} The value with opaque rgb colors as hex.
 */
export function opaqueRgbToHex(value: string): string {

    return value.replace(OPAQUE_RGB, (_match, red: string, green: string, blue: string) => '#' + [red, green, blue].map(channel => Math.min(255, Number(channel)).toString(16).padStart(2, '0')).join(''))
}

/**
 * Unescapes a CSS identifier as it appears in a selector: `\:` is `:`, `\32 ` is `2`.
 *
 * @param {string} escaped - The identifier with CSS escapes.
 *
 * @returns {string} The identifier as written in the source, e.g. `md:hover:bg-x`.
 */
export function unescapeCssIdentifier(escaped: string): string {

    return escaped.replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g, (_match, hex: string | undefined, character: string | undefined) => hex ? String.fromCodePoint(parseInt(hex, 16)) : character as string)
}

/**
 * Gives the variant prefixes of a class name: everything before its last top-level colon.
 * Colons inside brackets (arbitrary values and variants) do not count.
 *
 * @param {string} className - The class name as written, e.g. `dark:md:hover:p-4`.
 *
 * @returns {string} The prefixes, e.g. `dark:md:hover`, or an empty string when there are none.
 */
export function variantOf(className: string): string {

    let depth = 0
    let lastColon = -1

    for (let index = 0; index < className.length; index++) {

        if (className[index] === '[') depth++
        if (className[index] === ']') depth--
        if (className[index] === ':' && depth === 0) lastColon = index
    }

    return lastColon === -1 ? '' : className.slice(0, lastColon)
}
