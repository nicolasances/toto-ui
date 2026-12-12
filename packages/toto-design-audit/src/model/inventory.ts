/** Version of the `inventory.json` structure. Bump it on any breaking change to the format documented in the README. */
export const SCHEMA_VERSION = 1

/** Every kind of visual value the audit collects. The order is the order used in the inventory and in the report. */
export const VALUE_KINDS = ['color', 'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'spacing', 'size', 'radius', 'border', 'shadow', 'opacity', 'zIndex', 'breakpoint', 'transitionDuration'] as const

/** One of the kinds of visual value. */
export type ValueKind = typeof VALUE_KINDS[number]

/** Where a value was found. */
export type SourceKind = 'css' | 'css-variable' | 'inline-style'

/** How a raw class name reached the inventory. */
export type ClassOrigin = 'apply' | 'className' | 'cn' | 'clsx' | 'cva'

/** One place in the scanned repo where a value was found. */
export interface ValueLocation {
    file: string;           // Path of the file, relative to the scanned repo, with forward slashes.
    line: number;           // 1-based line number.
    source: SourceKind;     // How the value was written in that place.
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

/** The inventory written to `inventory.json`. */
export interface Inventory {
    schemaVersion: number;                          // See `SCHEMA_VERSION`.
    values: Record<ValueKind, ValueEntry[]>;        // Values per kind, sorted by count (descending) then value. Every kind is present.
    cssVariables: CssVariableEntry[];               // CSS custom property declarations, sorted by file, line and name.
    classNames: ClassNameEntry[];                   // Raw class names sorted by count (descending) then name.
    unresolved: UnresolvedEntry[];                  // Everything that could not be read, sorted by file and line.
}
