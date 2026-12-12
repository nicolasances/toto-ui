/** A color as red, green and blue channels (0-255) and an alpha (0-1). */
export interface ParsedColor {
    red: number;        // 0-255.
    green: number;      // 0-255.
    blue: number;       // 0-255.
    alpha: number;      // 0-1, rounded to 3 decimals so equal transparencies compare equal.
}

const HEX_COLOR = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/
const COLOR_FUNCTION = /^(rgb|rgba|hsl|hsla)\(([^()]*)\)$/

/**
 * Reads a normalized color value: hex, `rgb()`/`rgba()` and `hsl()`/`hsla()`, in the comma and the space syntax.
 * Anything else (`var()`, `transparent`, `oklch()`...) cannot be placed in a color space with certainty, so it is not read.
 *
 * @param {string} value - The color as found in the inventory (lowercase).
 *
 * @returns {ParsedColor | undefined} The channels, or undefined when the value is not one of the supported notations.
 */
export function parseColor(value: string): ParsedColor | undefined {

    const text = value.trim().toLowerCase()
    const hex = HEX_COLOR.exec(text)

    if (hex) return parseHex(hex[1])

    const color = COLOR_FUNCTION.exec(text)

    if (!color) return undefined

    const parts = color[2].replace(/[/,]/g, ' ').split(/\s+/).filter(part => part.length > 0)

    if (parts.length !== 3 && parts.length !== 4) return undefined

    const alpha = parts.length === 4 ? readFraction(parts[3]) : 1

    if (alpha === undefined) return undefined

    return color[1].startsWith('rgb') ? parseRgb(parts, alpha) : parseHsl(parts, alpha)
}

/**
 * Reads the digits of a hex color.
 *
 * @param {string} digits - 3, 4, 6 or 8 hex digits, without the `#`.
 *
 * @returns {ParsedColor} The color.
 */
function parseHex(digits: string): ParsedColor {

    const full = digits.length <= 4 ? [...digits].map(digit => digit + digit).join('') : digits
    const channel = (index: number): number => parseInt(full.slice(index * 2, index * 2 + 2), 16)

    return { red: channel(0), green: channel(1), blue: channel(2), alpha: full.length === 8 ? round(channel(3) / 255) : 1 }
}

/**
 * Reads the channels of an `rgb()` color.
 *
 * @param {string[]} parts - Red, green, blue, as numbers or percentages.
 * @param {number} alpha - The alpha.
 *
 * @returns {ParsedColor | undefined} The color, or undefined when a channel is not a number.
 */
function parseRgb(parts: string[], alpha: number): ParsedColor | undefined {

    const channels = parts.slice(0, 3).map(part => part.endsWith('%') ? Number(part.slice(0, -1)) * 2.55 : Number(part))

    if (channels.some(channel => Number.isNaN(channel))) return undefined

    const [red, green, blue] = channels.map(channel => Math.min(255, Math.max(0, Math.round(channel))))

    return { red, green, blue, alpha }
}

/**
 * Reads the channels of an `hsl()` color and converts them to RGB.
 *
 * @param {string[]} parts - Hue (degrees), saturation and lightness (percentages).
 * @param {number} alpha - The alpha.
 *
 * @returns {ParsedColor | undefined} The color, or undefined when a part is not valid.
 */
function parseHsl(parts: string[], alpha: number): ParsedColor | undefined {

    const hue = Number(parts[0].replace(/deg$/, ''))
    const saturation = Number(parts[1].replace(/%$/, '')) / 100
    const lightness = Number(parts[2].replace(/%$/, '')) / 100

    if ([hue, saturation, lightness].some(part => Number.isNaN(part)) || !parts[1].endsWith('%') || !parts[2].endsWith('%')) return undefined

    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
    const channel = (offset: number): number => {
        const position = (offset + hue / 30) % 12

        return Math.round(255 * (lightness - chroma / 2 * Math.max(-1, Math.min(position - 3, 9 - position, 1))))
    }

    return { red: channel(0), green: channel(8), blue: channel(4), alpha }
}

/**
 * Reads an alpha written as a number or a percentage.
 *
 * @param {string} text - The alpha.
 *
 * @returns {number | undefined} A value between 0 and 1, or undefined when it is not a number.
 */
function readFraction(text: string): number | undefined {

    const number = text.endsWith('%') ? Number(text.slice(0, -1)) / 100 : Number(text)

    return Number.isNaN(number) ? undefined : round(Math.min(1, Math.max(0, number)))
}

/**
 * Rounds to 3 decimals.
 *
 * @param {number} number - The number.
 *
 * @returns {number} The rounded number.
 */
function round(number: number): number {

    return Math.round(number * 1000) / 1000
}
