/** Version of the `inventory.json` structure. Bump it on any breaking change to the format documented in the README. */
export const SCHEMA_VERSION = 2

/** Every kind of visual value the audit collects. The order is the order used in the inventory and in the report. */
export const VALUE_KINDS = ['color', 'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'spacing', 'size', 'radius', 'border', 'shadow', 'opacity', 'zIndex', 'breakpoint', 'transitionDuration'] as const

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

/** The inventory written to `inventory.json`. */
export interface Inventory {
    schemaVersion: number;                          // See `SCHEMA_VERSION`.
    values: Record<ValueKind, ValueEntry[]>;        // Values per kind, sorted by count (descending) then value. Every kind is present.
    cssVariables: CssVariableEntry[];               // CSS custom property declarations, sorted by file, line and name.
    classNames: ClassNameEntry[];                   // Raw class names of the app sorted by count (descending) then name.
    tailwind: TailwindStatus;                       // Whether the Tailwind classes were resolved to the values in `values`.
    dependencies: DependencyValues[];               // Values from the Tailwind classes in dependencies, per package sorted by name. Not counted in `values`.
    unresolved: UnresolvedEntry[];                  // Everything that could not be read, sorted by file and line.
}
