import { ScaleStep, ValueEntry } from '../model/inventory.js'

const NUMERIC_VALUE = /^(-?(?:\d+\.?\d*|\.\d+))(px|rem|em)?$/
const PIXELS_PER_FONT_UNIT = 16

/** Lists the values of one kind as a scale sorted by magnitude. Never merges values. */
export class ScaleBuilder {

    /**
     * Builds a scale.
     *
     * Rules:
     * - Numbers (`px`, `rem` and `em` at 16px per unit, or unitless) come first, sorted by magnitude. Anything else (`100%`, `auto`, `calc()`...) follows in text order.
     * - Values with the same magnitude (`16px` and `1rem`) stay separate and are ordered by text.
     *
     * @param {ValueEntry[]} entries - The entries of one kind.
     *
     * @returns {ScaleStep[]} The steps, with their counts.
     */
    build(entries: ValueEntry[]): ScaleStep[] {

        return entries.map(entry => ({ value: entry.value, count: entry.count, magnitude: this.magnitudeOf(entry.value) })).sort((a, b) => {

            if (a.magnitude !== undefined && b.magnitude !== undefined && a.magnitude !== b.magnitude) return a.magnitude - b.magnitude
            if ((a.magnitude === undefined) !== (b.magnitude === undefined)) return a.magnitude === undefined ? 1 : -1

            return a.value < b.value ? -1 : a.value > b.value ? 1 : 0
        }).map(({ value, count }) => ({ value, count }))
    }

    /**
     * Gives the magnitude of a value in pixels.
     *
     * @param {string} value - The value.
     *
     * @returns {number | undefined} The magnitude, or undefined when the value is not a plain number or length.
     */
    private magnitudeOf(value: string): number | undefined {

        const match = NUMERIC_VALUE.exec(value)

        if (!match) return undefined

        return Number(match[1]) * (match[2] === 'rem' || match[2] === 'em' ? PIXELS_PER_FONT_UNIT : 1)
    }
}
