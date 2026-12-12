import { ClassOrigin, SourceKind, TailwindStatus, ValueKind } from './inventory.js'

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

/** Something that could not be read. */
export interface UnresolvedItem {
    file: string;           // Path relative to the scanned repo.
    line: number;           // 1-based line number.
    reason: string;         // Why it could not be read.
    snippet?: string;       // The source text involved.
}

/** Everything the collectors found in one or more files, before aggregation into the inventory. */
export class Collection {

    readonly observations: Observation[] = []
    readonly classUsages: ClassUsage[] = []
    readonly cssVariables: CssVariableDeclaration[] = []
    readonly unresolved: UnresolvedItem[] = []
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
    }
}
