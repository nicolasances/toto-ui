import { Collection, Observation } from '../model/Collection.js'
import { TailwindUnavailableError } from '../model/errors.js'
import { SourceKind, TailwindStatus } from '../model/inventory.js'
import { CssVariableResolver } from './CssVariableResolver.js'
import { DependencyPackage, DependencySources } from './DependencySources.js'
import { GeneratedCssReader, ResolvedClass } from './GeneratedCssReader.js'
import { TailwindEngine } from './TailwindEngine.js'

/** Resolves the Tailwind classes of an app to values, using the Tailwind and the config installed in the app. */
export class TailwindResolver {

    /**
     * Resolves the class names the collectors found, and the classes of the dependencies the Tailwind config scans.
     * Adds the values to the collection as observations (the dependency ones are tagged with their package), and the custom properties the classes use as variable references.
     *
     * Rules:
     * - When Tailwind cannot be used, nothing is added and the reason is returned: the rest of the audit goes on.
     * - Classes that are not Tailwind classes give nothing. Classes built at runtime were already listed as unresolved by the collectors.
     *
     * @param {string} root - Path of the audited app.
     * @param {Collection} collection - What the collectors found. Resolved values are added to it.
     *
     * @returns {Promise<TailwindStatus>} Whether the classes were resolved, and why not when they were not.
     */
    async resolve(root: string, collection: Collection): Promise<TailwindStatus> {

        try {
            const engine = TailwindEngine.open(root)
            const reader = new GeneratedCssReader(new CssVariableResolver(collection.cssVariables))
            const ownValues = await this.resolveOwnClasses(engine, reader, collection)
            const dependencyValues = await this.resolveDependencies(root, engine, reader, collection)

            collection.observations.push(...ownValues, ...dependencyValues)

            return { status: 'resolved', version: engine.version }
        }
        catch (error) {
            if (!(error instanceof TailwindUnavailableError)) throw error

            return { status: error.status, ...(error.version && { version: error.version }), message: error.message }
        }
    }

    /**
     * Resolves the classes the app itself uses.
     *
     * @param {TailwindEngine} engine - The app's Tailwind.
     * @param {GeneratedCssReader} reader - Reads the generated CSS.
     * @param {Collection} collection - What the collectors found. The variable references of the classes are added to it.
     *
     * @returns {Promise<Observation[]>} One observation per value of each usage.
     */
    private async resolveOwnClasses(engine: TailwindEngine, reader: GeneratedCssReader, collection: Collection): Promise<Observation[]> {

        const usages = collection.classUsages

        if (usages.length === 0) return []

        const names = [...new Set(usages.map(usage => usage.name))]
        const resolved = this.byName(reader.read(await engine.generate(names.join(' '))))

        for (const usage of usages) this.addVariableReferences(collection, resolved.get(usage.name), usage.file, usage.line)

        return usages.flatMap(usage => (resolved.get(usage.name)?.values ?? []).map(({ kind, value }) => this.observation(resolved.get(usage.name) as ResolvedClass, kind, value, usage.file, usage.line)))
    }

    /**
     * Resolves the classes found in the dependencies that the Tailwind `content` setting includes.
     *
     * @param {string} root - Path of the audited app.
     * @param {TailwindEngine} engine - The app's Tailwind.
     * @param {GeneratedCssReader} reader - Reads the generated CSS.
     * @param {Collection} collection - What the collectors found. The variable references of the classes are added to it.
     *
     * @returns {Promise<Observation[]>} The observations, each tagged with its package.
     */
    private async resolveDependencies(root: string, engine: TailwindEngine, reader: GeneratedCssReader, collection: Collection): Promise<Observation[]> {

        const observations: Observation[] = []

        for (const dependency of await new DependencySources(root).read(engine.dependencyContentGlobs())) observations.push(...await this.resolveDependency(engine, reader, dependency, collection))

        return observations
    }

    /**
     * Resolves the classes of one dependency, one observation per place each class is written.
     *
     * @param {TailwindEngine} engine - The app's Tailwind.
     * @param {GeneratedCssReader} reader - Reads the generated CSS.
     * @param {DependencyPackage} dependency - The dependency.
     * @param {Collection} collection - What the collectors found. The variable references of the classes are added to it.
     *
     * @returns {Promise<Observation[]>} The observations, tagged with the package.
     */
    private async resolveDependency(engine: TailwindEngine, reader: GeneratedCssReader, dependency: DependencyPackage, collection: Collection): Promise<Observation[]> {

        const resolved = reader.read(await engine.generate(dependency.classText))

        for (const entry of resolved) for (const { file, line } of dependency.locate(entry.name)) this.addVariableReferences(collection, entry, file, line)

        return resolved.flatMap(entry => dependency.locate(entry.name).flatMap(({ file, line }) => entry.values.map(({ kind, value }) => ({ ...this.observation(entry, kind, value, file, line), package: dependency.name }))))
    }

    /**
     * Records the custom properties a class uses, at the place the class is written.
     *
     * @param {Collection} collection - Where to add the references.
     * @param {ResolvedClass | undefined} resolved - The class. Nothing is added when it is not a Tailwind class.
     * @param {string} file - Where the class is written.
     * @param {number} line - The line where it is written.
     */
    private addVariableReferences(collection: Collection, resolved: ResolvedClass | undefined, file: string, line: number): void {

        for (const variable of resolved?.variables ?? []) collection.variableReferences.push({ ...variable, file, line })
    }

    /**
     * Builds the observation of one value of a class at one place.
     *
     * @param {ResolvedClass} resolved - The class.
     * @param {Observation['kind']} kind - The kind of the value.
     * @param {string} value - The value.
     * @param {string} file - Where the class is written.
     * @param {number} line - The line where it is written.
     *
     * @returns {Observation} The observation. Its source is `tailwind-arbitrary` for classes with a `[...]` value.
     */
    private observation(resolved: ResolvedClass, kind: Observation['kind'], value: string, file: string, line: number): Observation {

        const source: SourceKind = resolved.name.includes('[') ? 'tailwind-arbitrary' : 'tailwind'

        return { kind, value, source, file, line, className: resolved.name, ...(resolved.variant && { variant: resolved.variant }) }
    }

    /**
     * Indexes resolved classes by name.
     *
     * @param {ResolvedClass[]} classes - The resolved classes.
     *
     * @returns {Map<string, ResolvedClass>} The classes by name.
     */
    private byName(classes: ResolvedClass[]): Map<string, ResolvedClass> {

        return new Map(classes.map(entry => [entry.name, entry]))
    }
}
