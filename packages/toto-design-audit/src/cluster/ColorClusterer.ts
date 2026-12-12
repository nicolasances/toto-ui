import { ColorCluster, ValueEntry } from '../model/inventory.js'
import { deltaE2000, Lab, toLab } from './ciede2000.js'
import { parseColor } from './colorParser.js'

/** A color of the inventory placed in the color space. */
interface PlacedColor {
    entry: ValueEntry;      // The inventory entry.
    lab: Lab;               // Its position in CIELAB.
    alpha: number;          // Its transparency.
}

/** Suggests clusters of near-duplicate colors. Never changes the values. */
export class ColorClusterer {

    /**
     * Clusters colors by perceptual distance.
     *
     * Rules:
     * - Colors with a different alpha are never in the same cluster: transparency is part of the color.
     * - The most used color of a group is its representative; a color joins it when its CIEDE2000 distance to it is below the threshold.
     * - Colors that cannot be read (`var()`, `transparent`, `oklch()`...) are left out. Clusters of a single color are not listed.
     * - The result depends only on the entries, not on their order.
     *
     * @param {ValueEntry[]} colors - The color entries of the inventory.
     * @param {number} threshold - The CIEDE2000 distance under which colors are clustered.
     *
     * @returns {ColorCluster[]} The clusters, sorted by total count (descending) then representative.
     */
    cluster(colors: ValueEntry[], threshold: number): ColorCluster[] {

        const clusters: ColorCluster[] = []

        for (const sameAlpha of this.groupByAlpha(colors)) clusters.push(...this.clusterGroup(sameAlpha, threshold))

        return clusters.sort((a, b) => b.count - a.count || (a.representative < b.representative ? -1 : a.representative > b.representative ? 1 : 0))
    }

    /**
     * Places the readable colors in the color space and groups them by alpha.
     *
     * @param {ValueEntry[]} colors - The color entries.
     *
     * @returns {PlacedColor[][]} One group per alpha, each sorted by count (descending) then value.
     */
    private groupByAlpha(colors: ValueEntry[]): PlacedColor[][] {

        const groups = new Map<number, PlacedColor[]>()

        for (const entry of colors) {

            const parsed = parseColor(entry.value)

            if (!parsed) continue

            const group = groups.get(parsed.alpha) ?? []

            group.push({ entry, lab: toLab(parsed), alpha: parsed.alpha })
            groups.set(parsed.alpha, group)
        }

        return [...groups.values()].map(group => group.sort((a, b) => b.entry.count - a.entry.count || (a.entry.value < b.entry.value ? -1 : a.entry.value > b.entry.value ? 1 : 0)))
    }

    /**
     * Clusters colors that share an alpha: each unassigned color, most used first, becomes a representative and takes the colors close to it.
     *
     * @param {PlacedColor[]} group - The colors, most used first.
     * @param {number} threshold - The distance under which colors are clustered.
     *
     * @returns {ColorCluster[]} The clusters of two or more colors.
     */
    private clusterGroup(group: PlacedColor[], threshold: number): ColorCluster[] {

        const clusters: ColorCluster[] = []
        const taken = new Set<PlacedColor>()

        for (const representative of group) {

            if (taken.has(representative)) continue

            taken.add(representative)

            const members = [{ value: representative.entry.value, count: representative.entry.count, deltaE: 0 }]

            for (const candidate of group) {

                if (taken.has(candidate)) continue

                const distance = deltaE2000(representative.lab, candidate.lab)

                if (distance >= threshold) continue

                taken.add(candidate)
                members.push({ value: candidate.entry.value, count: candidate.entry.count, deltaE: Math.round(distance * 100) / 100 })
            }

            if (members.length > 1) clusters.push({ representative: representative.entry.value, count: members.reduce((total, member) => total + member.count, 0), members })
        }

        return clusters
    }
}
