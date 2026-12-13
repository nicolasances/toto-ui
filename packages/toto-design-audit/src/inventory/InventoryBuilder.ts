import { ColorClusterer } from '../cluster/ColorClusterer.js'
import { ProblemDetector } from '../problems/ProblemDetector.js'
import { ScaleBuilder } from '../cluster/ScaleBuilder.js'
import { AuditOptions, DEFAULT_COLOR_THRESHOLD } from '../model/AuditOptions.js'
import { Collection, Observation } from '../model/Collection.js'
import { ClassNameEntry, DependencyValues, Inventory, SCALE_KINDS, ScaleKind, ScaleStep, SCHEMA_VERSION, SourceKind, VALUE_KINDS, ValueEntry, ValueKind } from '../model/inventory.js'

/** Turns what the collectors found into the inventory. Owns the sorting, which makes the output deterministic. */
export class InventoryBuilder {

    private readonly colorClusterer = new ColorClusterer()
    private readonly scaleBuilder = new ScaleBuilder()
    private readonly problemDetector = new ProblemDetector()

    /**
     * Aggregates a collection into an inventory.
     *
     * Rules:
     * - Every value kind is present, even when empty.
     * - Values and class names are sorted by count (descending) then alphabetically; locations by file and line.
     * - The result does not depend on the order of the collection.
     * - Color clusters and scales are added information: they never change or remove a value.
     *
     * @param {Collection} collection - What the collectors found.
     * @param {AuditOptions} options - What the user tuned. The color threshold defaults to 3.
     *
     * @returns {Inventory} The inventory.
     */
    build(collection: Collection, options: AuditOptions = { colorThreshold: DEFAULT_COLOR_THRESHOLD }): Inventory {

        const values = this.buildValues(collection.observations.filter(observation => observation.package === undefined))

        return {
            schemaVersion: SCHEMA_VERSION,
            values,
            colorClusters: { threshold: options.colorThreshold, clusters: this.colorClusterer.cluster(values.color, options.colorThreshold) },
            scales: this.buildScales(values),
            problems: this.problemDetector.detect(collection),
            cssVariables: [...collection.cssVariables].sort((a, b) => compareText(a.file, b.file) || a.line - b.line || compareText(a.name, b.name)),
            classNames: this.buildClassNames(collection),
            tailwind: collection.tailwind,
            dependencies: this.buildDependencies(collection.observations),
            components: collection.components,
            unresolved: [...collection.unresolved].sort((a, b) => compareText(a.file, b.file) || a.line - b.line || compareText(a.reason, b.reason)),
        }
    }

    /**
     * Builds the sorted scale of each scale kind.
     *
     * @param {Record<ValueKind, ValueEntry[]>} values - The values of the app.
     *
     * @returns {Record<ScaleKind, ScaleStep[]>} The scales.
     */
    private buildScales(values: Record<ValueKind, ValueEntry[]>): Record<ScaleKind, ScaleStep[]> {

        const scales = {} as Record<ScaleKind, ScaleStep[]>

        for (const kind of SCALE_KINDS) scales[kind] = this.scaleBuilder.build(values[kind])

        return scales
    }

    /**
     * Builds the values of each dependency, kept apart from the values of the app.
     *
     * @param {Observation[]} observations - Every observation, of the app and of dependencies.
     *
     * @returns {DependencyValues[]} One entry per package that has values, sorted by package name.
     */
    private buildDependencies(observations: Observation[]): DependencyValues[] {

        const fromDependencies = observations.filter(observation => observation.package !== undefined)

        return [...groupBy(fromDependencies, observation => observation.package as string)].map(([name, group]) => ({ package: name, values: this.buildValues(group) })).sort((a, b) => compareText(a.package, b.package))
    }

    /**
     * Groups observations by kind and value.
     *
     * @param {Observation[]} observations - The observations.
     *
     * @returns {Record<ValueKind, ValueEntry[]>} The entries per kind.
     */
    private buildValues(observations: Observation[]): Record<ValueKind, ValueEntry[]> {

        const values = {} as Record<ValueKind, ValueEntry[]>

        for (const kind of VALUE_KINDS) {

            const ofKind = observations.filter(observation => observation.kind === kind)
            const byValue = groupBy(ofKind, observation => observation.value)

            values[kind] = [...byValue].map(([value, group]) => this.buildEntry(value, group)).sort((a, b) => b.count - a.count || compareText(a.value, b.value))
        }

        return values
    }

    /**
     * Builds the entry of one value from all its observations.
     *
     * @param {string} value - The value.
     * @param {Observation[]} observations - Every observation of that value.
     *
     * @returns {ValueEntry} The entry.
     */
    private buildEntry(value: string, observations: Observation[]): ValueEntry {

        const locations = observations.map(({ file, line, source, className, variant }) => ({ file, line, source, ...(className && { className }), ...(variant && { variant }) })).sort((a, b) => compareText(a.file, b.file) || a.line - b.line || compareText(a.source, b.source) || compareText(a.className ?? '', b.className ?? ''))
        const sources = [...new Set(locations.map(location => location.source))].sort() as SourceKind[]

        return { value, count: locations.length, sources, locations }
    }

    /**
     * Groups raw class usages by class name.
     *
     * @param {Collection} collection - What the collectors found.
     *
     * @returns {ClassNameEntry[]} The entries.
     */
    private buildClassNames(collection: Collection): ClassNameEntry[] {

        return [...groupBy(collection.classUsages, usage => usage.name)].map(([name, usages]) => {

            const locations = usages.map(({ file, line, origin }) => ({ file, line, origin })).sort((a, b) => compareText(a.file, b.file) || a.line - b.line || compareText(a.origin, b.origin))

            return { name, count: locations.length, locations }
        }).sort((a, b) => b.count - a.count || compareText(a.name, b.name))
    }
}

/**
 * Compares two strings by code unit, independent of the locale of the machine.
 *
 * @param {string} a - First string.
 * @param {string} b - Second string.
 *
 * @returns {number} Negative, zero or positive.
 */
function compareText(a: string, b: string): number {

    return a < b ? -1 : a > b ? 1 : 0
}

/**
 * Groups items by a key.
 *
 * @param {T[]} items - The items.
 * @param {(item: T) => string} keyOf - Gives the key of an item.
 *
 * @returns {Map<string, T[]>} The items per key.
 */
function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {

    const groups = new Map<string, T[]>()

    for (const item of items) { const key = keyOf(item); const group = groups.get(key) ?? []; group.push(item); groups.set(key, group) }

    return groups
}
