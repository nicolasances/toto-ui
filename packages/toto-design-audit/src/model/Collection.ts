import { ClassOrigin, ComponentsInventory, SourceKind, TailwindStatus, ValueKind } from './inventory.js'

/** One value found in a file, before aggregation. */
export interface Observation {
    kind: ValueKind;        // The kind of value.
    value: string;          // The normalized value.
    source: SourceKind;     // How the value was written.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
    className?: string;     // The Tailwind class that produced the value.
    variant?: string;       // The prefixes of that class, when it has any.
    package?: string;       // The dependency the value comes from. Absent for the values of the app itself.
}

/** One raw class name found in a file, before aggregation. */
export interface ClassUsage {
    name: string;           // The class name as written.
    origin: ClassOrigin;    // How it reached the code.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
}

/** One CSS custom property declaration found in a file. */
export interface CssVariableDeclaration {
    name: string;           // The property name including the dashes.
    value: string;          // The declared value, whitespace collapsed.
    selector: string;       // The selector or at-rule holding the declaration.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
}

/** One place a custom property is used through `var()`. */
export interface VariableReference {
    name: string;           // The custom property name including the dashes.
    property?: string;      // The CSS property whose value holds the reference, e.g. `color`. Absent when it is not known (a string in a component).
    direct: boolean;        // True when the whole value of the property is that `var()`.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
}

/** A CSS rule that declares custom properties under a theme selector such as `.dark` or `[data-theme="dark"]`. */
export interface ThemeBlock {
    selector: string;       // The selector of the rule as written, e.g. `.dark`.
    token: string;          // What has to be set in the markup for the block to apply: the class name or the attribute value, e.g. `dark`.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number of the rule.
}

/** Something that could not be read. */
export interface UnresolvedItem {
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
    reason: string;         // Why it could not be read.
    snippet?: string;       // The source text involved.
}

/** A React component defined in a file. */
export interface ComponentDefinition {
    name: string;           // The name of the function, class or constant.
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
    exportedAs: string[];   // The names the module exports it under; `default` for the default export. Empty when it is not exported.
}

/** One import declaration found in a file. */
export interface ModuleImport {
    file: string;           // Path of the importing file, relative to the scanned repo.
    line: number;           // 1-based line number.
    specifier: string;      // The module as written, e.g. `./Button` or `toto-react`.
    names: string[];        // What is imported: `default`, `*` for a namespace, or the exported names. Type-only imports are left out.
}

/** Everything the collectors found in one or more files, before aggregation into the inventory. */
export class Collection {

    readonly observations: Observation[] = []
    readonly classUsages: ClassUsage[] = []
    readonly cssVariables: CssVariableDeclaration[] = []
    readonly unresolved: UnresolvedItem[] = []
    readonly variableReferences: VariableReference[] = []
    readonly themeBlocks: ThemeBlock[] = []
    readonly componentDefinitions: ComponentDefinition[] = []
    readonly moduleImports: ModuleImport[] = []
    readonly stringWords: Set<string> = new Set()       // Every whitespace separated word of the string literals in the components. Tells what the code can set, e.g. the class `dark`.
    components: ComponentsInventory = { candidates: [], duplicateGroups: [] }     // Set by the component analysis. Merging does not carry it over.
    tailwind: TailwindStatus = { status: 'not-installed' }      // Set by the Tailwind resolution. Merging does not carry it over.

    /**
     * Adds everything found in another collection to this one.
     *
     * @param {Collection} other - The collection to take items from.
     */
    merge(other: Collection): void {

        this.observations.push(...other.observations)
        this.classUsages.push(...other.classUsages)
        this.cssVariables.push(...other.cssVariables)
        this.unresolved.push(...other.unresolved)
        this.variableReferences.push(...other.variableReferences)
        this.themeBlocks.push(...other.themeBlocks)
        this.componentDefinitions.push(...other.componentDefinitions)
        this.moduleImports.push(...other.moduleImports)
        for (const word of other.stringWords) this.stringWords.add(word)
    }
}
