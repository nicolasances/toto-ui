/** Version of the `inventory.json` structure. Bump it on any breaking change to the format documented in the README. */
export const SCHEMA_VERSION = 4

/** Every kind of visual value the audit collects. The order is the order used in the inventory and in the report. */
export const VALUE_KINDS = ['color', 'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'spacing', 'size', 'radius', 'border', 'shadow', 'opacity', 'zIndex', 'breakpoint', 'transitionDuration'] as const

/** The kinds listed as a sorted scale: the ones that are lengths or numbers on a scale. */
export const SCALE_KINDS = ['fontSize', 'spacing', 'size', 'radius', 'lineHeight', 'zIndex'] as const

/** One of the kinds listed as a scale. */
export type ScaleKind = typeof SCALE_KINDS[number]

/** One of the kinds of visual value. */
export type ValueKind = typeof VALUE_KINDS[number]

/** Where a value was found. */
export type SourceKind = 'css' | 'css-variable' | 'inline-style' | 'tailwind' | 'tailwind-arbitrary'

/** How a raw class name reached the inventory. */
export type ClassOrigin = 'apply' | 'className' | 'cn' | 'clsx' | 'cva'

/** One place in the scanned repo where a value was found. */
export interface ValueLocation {
    file: string;           // Path of the file, relative to the scanned repo, with forward slashes.
    line: number;           // 1-based line number.
    source: SourceKind;     // How the value was written in that place.
    className?: string;     // The Tailwind class that produced the value, as written. Only for the Tailwind sources.
    variant?: string;       // The prefixes of that class, e.g. `md`, `hover` or `dark:md`. Absent when the class has none.
}

/** One distinct value of a given kind, with everything known about its usage. */
export interface ValueEntry {
    value: string;                  // The normalized value, e.g. `#00acc1` or `12px`.
    count: number;                  // Number of places the value is used. Equals `locations.length`.
    sources: SourceKind[];          // The distinct source kinds the value was found in, sorted.
    locations: ValueLocation[];     // Every place the value was found, sorted by file and line.
}

/** One CSS custom property declaration. */
export interface CssVariableEntry {
    name: string;           // The property name including the dashes, e.g. `--background`.
    value: string;          // The declared value as written, with whitespace collapsed.
    selector: string;       // The selector (or at-rule) of the block holding the declaration, e.g. `:root`.
    file: string;           // Path of the file, relative to the scanned repo.
    line: number;           // 1-based line number.
}

/** One place a raw class name was found. */
export interface ClassNameLocation {
    file: string;           // Path of the file, relative to the scanned repo.
    line: number;           // 1-based line number.
    origin: ClassOrigin;    // Whether it came from `@apply`, a `className` string or a `cn()` / `clsx()` / `cva()` call.
}

/** One raw class name, not resolved to values yet. */
export interface ClassNameEntry {
    name: string;                       // The class name as written, including any prefix such as `md:`.
    count: number;                      // Number of places the class name was found. Equals `locations.length`.
    locations: ClassNameLocation[];     // Every place the class name was found, sorted by file and line.
}

/** Something that could not be read. Listed, never guessed. */
export interface UnresolvedEntry {
    file: string;           // Path of the file, relative to the scanned repo.
    line: number;           // 1-based line number. 1 when a whole file failed to parse.
    reason: string;         // Why it could not be read.
    snippet?: string;       // The source text involved, when there is one.
}

/** How far the Tailwind resolution got. */
export type TailwindStatusKind = 'resolved' | 'not-installed' | 'unsupported' | 'failed'

/** The outcome of resolving Tailwind classes. Anything but `resolved` means the classes stayed unresolved. */
export interface TailwindStatus {
    status: TailwindStatusKind;     // `resolved`, or why it could not be: no Tailwind, a version other than 3, or an error.
    version?: string;               // The installed Tailwind version, when one was found.
    message?: string;               // Why the resolution stopped. Absent when `status` is `resolved`.
}

/** The values of one dependency, found through the Tailwind `content` setting of the app. */
export interface DependencyValues {
    package: string;                                // The package name, e.g. `toto-react`.
    values: Record<ValueKind, ValueEntry[]>;        // Values per kind, sorted like the values of the app. Every kind is present.
}

/** One color in a cluster. */
export interface ColorClusterMember {
    value: string;          // The color, as in `values.color`.
    count: number;          // Number of places it is used.
    deltaE: number;         // CIEDE2000 distance to the representative, rounded to 2 decimals. 0 for the representative.
}

/** Colors that look alike and have the same alpha. A suggestion: the values in `values.color` are never merged. */
export interface ColorCluster {
    representative: string;             // The suggested color for the whole cluster: its most used member.
    count: number;                      // Total uses of all members.
    members: ColorClusterMember[];      // Every member including the representative (first), sorted by count (descending) then value.
}

/** The color clusters, with the threshold they were computed with. */
export interface ColorClustering {
    threshold: number;                  // The CIEDE2000 distance under which colors are clustered.
    clusters: ColorCluster[];           // Clusters of at least two colors, sorted by total count (descending) then representative.
}

/** One step of a scale. */
export interface ScaleStep {
    value: string;          // The value, as in `values.<kind>`.
    count: number;          // Number of places it is used.
}

/** The kinds of problem the audit flags. The order is the order in the report. */
export const PROBLEM_KINDS = ['invalid-color-variable', 'unused-variable', 'unused-theme-block'] as const

/** One of the kinds of problem. */
export type ProblemKind = typeof PROBLEM_KINDS[number]

/** Something broken or dead in the declarations of the repo. Reported, never fixed. */
export interface Problem {
    kind: ProblemKind;          // What is wrong: a variable holding a non-color where a color is expected, a variable nothing uses, a theme block nothing activates.
    subject: string;            // What it is about: the variable name, or the selector of the theme block.
    file: string;               // Path of the file holding the declaration, relative to the scanned repo.
    line: number;               // 1-based line number of the declaration.
    explanation: string;        // A short explanation, with where the variable is used when that matters.
}

/** Where a component comes from. */
export type ComponentSource = 'local' | 'toto-react' | 'shadcn'

/** One component candidate: defined in the app, or imported from a shared source. */
export interface ComponentEntry {
    name: string;               // The component name. For a shadcn component it is the name of its file, e.g. `button`.
    source: ComponentSource;    // `local` when defined in the app, `toto-react` when imported from that package, `shadcn` when it lives in the `components/ui` folder.
    file?: string;              // Path of the file defining it, relative to the scanned repo. Absent for `toto-react`.
    importCount: number;        // Number of distinct files that import it. Equals `importedBy.length`.
    importedBy: string[];       // The files that import it, sorted.
}

/** One member of a duplicate group. */
export interface DuplicateMember {
    name: string;               // As in the component entry.
    source: ComponentSource;    // As in the component entry.
    file?: string;              // As in the component entry.
}

/** Components whose names are similar. Only the names are compared: it is a lead to look at, not a verdict. */
export interface DuplicateGroup {
    key: string;                        // The words the names have in common, e.g. `progress bar`.
    members: DuplicateMember[];         // At least two, sorted by source, name and file.
}

/** The component candidates of the app. */
export interface ComponentsInventory {
    candidates: ComponentEntry[];       // Sorted by number of importing files (descending), then name, source and file.
    duplicateGroups: DuplicateGroup[];  // Components with similar names, sorted by key.
}

/** The inventory written to `inventory.json`. */
export interface Inventory {
    schemaVersion: number;                          // See `SCHEMA_VERSION`.
    values: Record<ValueKind, ValueEntry[]>;        // Values per kind, sorted by count (descending) then value. Every kind is present.
    colorClusters: ColorClustering;                 // Suggested groups of near-duplicate colors. Added information: `values` is not changed by it.
    scales: Record<ScaleKind, ScaleStep[]>;         // Values of the scale kinds sorted by magnitude, with counts. Every scale kind is present.
    problems: Problem[];                            // Broken or dead declarations, sorted by kind, file, line and subject. Only flagged: nothing is removed from `values` or `cssVariables`.
    cssVariables: CssVariableEntry[];               // CSS custom property declarations, sorted by file, line and name.
    classNames: ClassNameEntry[];                   // Raw class names of the app sorted by count (descending) then name.
    tailwind: TailwindStatus;                       // Whether the Tailwind classes were resolved to the values in `values`.
    dependencies: DependencyValues[];               // Values from the Tailwind classes in dependencies, per package sorted by name. Not counted in `values`.
    components: ComponentsInventory;                // Components defined in the app or imported from `toto-react` or shadcn, with import counts and name-similar groups.
    unresolved: UnresolvedEntry[];                  // Everything that could not be read, sorted by file and line.
}
