import { ComponentEntry, DuplicateGroup } from '../model/inventory.js'

/** Finds components whose names look alike. Names only: nothing about what the components do or look like. */
export class DuplicateFinder {

    /**
     * Groups components by the last two words of their names.
     *
     * Rules:
     * - Names are split into lowercase words whatever their style: `RoundButton`, `round-button` and `round_button` give `round button`.
     * - The key is the last two words, or the only word of a one-word name. `ProgressBar`, `SessionProgressBar` and `TopicProgressBar` share `progress bar`.
     * - `RoundButton` and `TextButton` do not group: ending with `Button` is not enough.
     * - A group has at least two members. Groups are sorted by key, members by source, name and file.
     *
     * @param {ComponentEntry[]} entries - The component candidates.
     *
     * @returns {DuplicateGroup[]} The groups.
     */
    find(entries: ComponentEntry[]): DuplicateGroup[] {

        const byKey = new Map<string, ComponentEntry[]>()

        for (const entry of entries) {
            const key = keyOf(entry.name)
            const group = byKey.get(key) ?? []

            group.push(entry)
            byKey.set(key, group)
        }

        return [...byKey].filter(([, group]) => group.length > 1).map(([key, group]) => ({
            key,
            members: group.sort((a, b) => compare(a.source, b.source) || compare(a.name, b.name) || compare(a.file ?? '', b.file ?? '')).map(({ name, source, file }) => ({ name, source, ...(file && { file }) })),
        })).sort((a, b) => compare(a.key, b.key))
    }
}

/**
 * Gives the key of a name: its last two words.
 *
 * @param {string} name - The component name.
 *
 * @returns {string} The words, lowercase, separated by a space.
 */
function keyOf(name: string): string {

    const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s_-]+/).filter(word => word !== '').map(word => word.toLowerCase())

    return words.slice(-2).join(' ')
}

/**
 * Compares two strings by code unit, independent of the locale of the machine.
 *
 * @param {string} a - First string.
 * @param {string} b - Second string.
 *
 * @returns {number} Negative, zero or positive.
 */
function compare(a: string, b: string): number {

    return a < b ? -1 : a > b ? 1 : 0
}
