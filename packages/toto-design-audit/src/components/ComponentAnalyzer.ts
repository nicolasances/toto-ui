import { basename, extname } from 'node:path/posix'
import { Collection, ComponentDefinition } from '../model/Collection.js'
import { ComponentEntry, ComponentSource, ComponentsInventory } from '../model/inventory.js'
import { DuplicateFinder } from './DuplicateFinder.js'
import { ModuleResolver } from './ModuleResolver.js'
import { ShadcnConfig } from './ShadcnConfig.js'

const SHARED_PACKAGES = ['toto-react']

/** A candidate while the imports are being counted. */
interface Candidate {
    name: string;
    source: ComponentSource;
    file?: string;
    importers: Set<string>;
}

/** Works out which components the app defines and imports, and how many files import each. */
export class ComponentAnalyzer {

    private readonly duplicateFinder = new DuplicateFinder()

    /**
     * Builds the component candidates of the app.
     *
     * Rules:
     * - Local: every component defined in the scanned files outside the shadcn folder, counted by the distinct files importing it by name or as default.
     * - shadcn: one entry per file of the folder named in `components.json` that defines a component, named after the file, counted by the distinct files importing that file.
     * - `toto-react`: every capitalized name imported from it, counted by distinct importing files.
     * - Namespace imports (`import * as ui`) and re-exports through barrel files are not followed.
     *
     * @param {Collection} collection - What the collectors found.
     * @param {string} root - Path of the repo.
     * @param {string[]} files - The scanned TSX/JSX files, relative to the repo.
     *
     * @returns {ComponentsInventory} The candidates and the groups of similar names.
     */
    analyze(collection: Collection, root: string, files: string[]): ComponentsInventory {

        const resolver = new ModuleResolver(root, files)
        const uiDirectory = new ShadcnConfig(root, resolver).uiDirectory()
        const candidates = new Map<string, Candidate>()
        const localKeys = new Map<string, Map<string, string>>()

        for (const definition of collection.componentDefinitions) this.registerDefinition(definition, uiDirectory, candidates, localKeys)

        for (const moduleImport of collection.moduleImports) {

            const resolved = resolver.resolve(moduleImport.file, moduleImport.specifier)

            if (resolved.kind === 'package' && SHARED_PACKAGES.includes(resolved.name)) this.countSharedImports(resolved.name, moduleImport.names, moduleImport.file, candidates)
            if (resolved.kind === 'file') this.countFileImport(resolved.file, moduleImport.names, moduleImport.file, candidates, localKeys)
        }

        const entries = [...candidates.values()].map(candidate => this.toEntry(candidate)).sort((a, b) => b.importCount - a.importCount || compare(a.name, b.name) || compare(a.source, b.source) || compare(a.file ?? '', b.file ?? ''))

        return { candidates: entries, duplicateGroups: this.duplicateFinder.find(entries) }
    }

    /**
     * Registers a defined component as a local candidate, or its file as a shadcn candidate.
     *
     * @param {ComponentDefinition} definition - The definition.
     * @param {string | undefined} uiDirectory - The shadcn folder, when the app has one.
     * @param {Map<string, Candidate>} candidates - The candidates by id.
     * @param {Map<string, Map<string, string>>} localKeys - For each file, the candidate id by export name. Filled here.
     */
    private registerDefinition(definition: ComponentDefinition, uiDirectory: string | undefined, candidates: Map<string, Candidate>, localKeys: Map<string, Map<string, string>>): void {

        if (uiDirectory && definition.file.startsWith(`${uiDirectory}/`)) {
            candidates.set(`shadcn:${definition.file}`, { name: basename(definition.file, extname(definition.file)), source: 'shadcn', file: definition.file, importers: new Set() })

            return
        }

        const id = `local:${definition.file}:${definition.name}`
        const byExport = localKeys.get(definition.file) ?? new Map<string, string>()

        candidates.set(id, { name: definition.name, source: 'local', file: definition.file, importers: new Set() })
        for (const exportName of definition.exportedAs) byExport.set(exportName, id)
        localKeys.set(definition.file, byExport)
    }

    /**
     * Counts a file as importer of every capitalized name it imports from a shared package.
     *
     * @param {string} packageName - The shared package.
     * @param {string[]} names - What the import takes.
     * @param {string} importer - The importing file.
     * @param {Map<string, Candidate>} candidates - The candidates by id.
     */
    private countSharedImports(packageName: string, names: string[], importer: string, candidates: Map<string, Candidate>): void {

        for (const name of names.filter(imported => /^[A-Z]/.test(imported))) {

            const id = `${packageName}:${name}`
            const candidate = candidates.get(id) ?? { name, source: packageName as ComponentSource, importers: new Set<string>() }

            candidate.importers.add(importer)
            candidates.set(id, candidate)
        }
    }

    /**
     * Counts a file as importer of what it takes from a scanned file: the shadcn component of that file, or the local components exported under the imported names.
     *
     * @param {string} target - The imported file.
     * @param {string[]} names - What the import takes.
     * @param {string} importer - The importing file.
     * @param {Map<string, Candidate>} candidates - The candidates by id.
     * @param {Map<string, Map<string, string>>} localKeys - For each file, the candidate id by export name.
     */
    private countFileImport(target: string, names: string[], importer: string, candidates: Map<string, Candidate>, localKeys: Map<string, Map<string, string>>): void {

        if (names.length === 0 || target === importer) return

        candidates.get(`shadcn:${target}`)?.importers.add(importer)

        for (const name of names) {
            const id = localKeys.get(target)?.get(name)

            if (id) candidates.get(id)?.importers.add(importer)
        }
    }

    /**
     * Turns a candidate into its inventory entry.
     *
     * @param {Candidate} candidate - The candidate.
     *
     * @returns {ComponentEntry} The entry.
     */
    private toEntry(candidate: Candidate): ComponentEntry {

        const importedBy = [...candidate.importers].sort(compare)

        return { name: candidate.name, source: candidate.source, ...(candidate.file && { file: candidate.file }), importCount: importedBy.length, importedBy }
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
function compare(a: string, b: string): number {

    return a < b ? -1 : a > b ? 1 : 0
}
