import { ValueKind } from '../model/inventory.js'
import { isColorLiteral, isGlobalKeyword, normalizeValue, splitTopLevel } from './cssValueSyntax.js'

/** A value read from a declaration, with the kind it belongs to. */
export interface ClassifiedValue {
    kind: ValueKind;        // The kind of value.
    value: string;          // The normalized value.
}

const COLOR_PROPERTIES = /^(color|background-color|(border(-(top|right|bottom|left|block|inline)(-(start|end))?)?|outline|text-decoration|column-rule)-color|fill|stroke|caret-color|accent-color)$/
const SPACING_PROPERTIES = /^((padding|margin)(-(top|right|bottom|left|inline|block)(-(start|end))?)?|gap|row-gap|column-gap)$/
const SIZE_PROPERTIES = /^(width|height|(min|max)-(width|height)|inline-size|block-size)$/
const RADIUS_PROPERTIES = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/
const BORDER_PROPERTIES = /^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?$/
const TIME_VALUE = /^(\d*\.)?\d+m?s$/

/**
 * Decides which kinds of value a CSS declaration holds, and what the values are.
 * This is the only place that maps a CSS property to a value kind. It is shared by the CSS and the inline style collectors.
 *
 * Rules:
 * - Shorthands holding several values (padding, margin, border-radius) give one value per part.
 * - `box-shadow` gives one value per shadow, `transition` one duration per transition.
 * - A `background` shorthand is only read when it is a plain color.
 * - Global keywords (`inherit`...) and properties that are not tracked give nothing.
 *
 * @param {string} property - The CSS property in kebab-case, e.g. `padding-left`.
 * @param {string} rawValue - The value as written.
 *
 * @returns {ClassifiedValue[]} The values found, empty when the declaration holds nothing tracked.
 */
export function classifyDeclaration(property: string, rawValue: string): ClassifiedValue[] {

    const name = property.trim().toLowerCase()

    if (isGlobalKeyword(rawValue)) return []

    if (COLOR_PROPERTIES.test(name)) return [{ kind: 'color', value: normalizeValue(rawValue, false) }]
    if (name === 'background') return isColorLiteral(rawValue) ? [{ kind: 'color', value: normalizeValue(rawValue, false) }] : []
    if (SPACING_PROPERTIES.test(name)) return eachPart(rawValue, 'spacing')
    if (SIZE_PROPERTIES.test(name)) return [{ kind: 'size', value: normalizeValue(rawValue, false) }]
    if (RADIUS_PROPERTIES.test(name)) return eachPart(rawValue.split('/').join(' '), 'radius')
    if (BORDER_PROPERTIES.test(name)) return [{ kind: 'border', value: normalizeValue(rawValue, false) }]
    if (name === 'box-shadow' || name === 'text-shadow') return eachShadow(rawValue)
    if (name === 'transition' || name === 'transition-duration') return eachDuration(rawValue)
    if (name === 'font-size') return [{ kind: 'fontSize', value: normalizeValue(rawValue, false) }]
    if (name === 'font-weight') return [{ kind: 'fontWeight', value: normalizeValue(rawValue, false) }]
    if (name === 'font-family') return [{ kind: 'fontFamily', value: normalizeValue(rawValue, true) }]
    if (name === 'line-height') return [{ kind: 'lineHeight', value: normalizeValue(rawValue, false) }]
    if (name === 'opacity') return [{ kind: 'opacity', value: normalizeValue(rawValue, false) }]
    if (name === 'z-index') return [{ kind: 'zIndex', value: normalizeValue(rawValue, false) }]

    return []
}

/**
 * Decides what a CSS custom property declaration holds. Only a color literal is recognised:
 * the kind of any other value (`56px` could be a size or a spacing) depends on how the variable is used, so it is not guessed.
 *
 * @param {string} rawValue - The declared value.
 *
 * @returns {ClassifiedValue[]} A single color, or nothing.
 */
export function classifyCustomPropertyValue(rawValue: string): ClassifiedValue[] {

    return isColorLiteral(rawValue) ? [{ kind: 'color', value: normalizeValue(rawValue, false) }] : []
}

/**
 * Gives one value per whitespace separated part.
 *
 * @param {string} rawValue - The value as written.
 * @param {ValueKind} kind - The kind of every part.
 *
 * @returns {ClassifiedValue[]} The parts.
 */
function eachPart(rawValue: string, kind: ValueKind): ClassifiedValue[] {

    return splitTopLevel(rawValue, 'whitespace').map(part => ({ kind, value: normalizeValue(part, false) }))
}

/**
 * Gives one shadow value per comma separated shadow. `none` is not a shadow.
 *
 * @param {string} rawValue - The value as written.
 *
 * @returns {ClassifiedValue[]} The shadows.
 */
function eachShadow(rawValue: string): ClassifiedValue[] {

    return splitTopLevel(rawValue, 'comma').filter(shadow => shadow.toLowerCase() !== 'none').map(shadow => ({ kind: 'shadow' as const, value: normalizeValue(shadow, false) }))
}

/**
 * Gives the first duration of each comma separated transition.
 *
 * @param {string} rawValue - The value as written.
 *
 * @returns {ClassifiedValue[]} The durations.
 */
function eachDuration(rawValue: string): ClassifiedValue[] {

    const durations: ClassifiedValue[] = []

    for (const transition of splitTopLevel(rawValue, 'comma')) {

        const duration = splitTopLevel(transition, 'whitespace').find(part => TIME_VALUE.test(part))

        if (duration) durations.push({ kind: 'transitionDuration', value: normalizeValue(duration, false) })
    }

    return durations
}
