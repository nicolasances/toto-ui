import { dirname, join, normalize } from 'node:path/posix'
import { join as joinNative } from 'node:path'
import ts from 'typescript'

const EXTENSIONS = ['.tsx', '.jsx']
const CONFIG_FILES = ['tsconfig.json', 'jsconfig.json']

/** What an import specifier points to. */
export type ResolvedModule = { kind: 'file'; file: string } | { kind: 'package'; name: string } | { kind: 'unknown' }

/** A `paths` entry of the tsconfig: a specifier pattern and where it points. */
interface PathAlias {
    prefix: string;         // What the pattern has before the `*`, or the whole pattern when it has none.
    suffix: string;         // What the pattern has after the `*`.
    wildcard: boolean;      // Whether the pattern has a `*`.
    targets: string[];      // Where it points, relative to the repo, still holding the `*`.
}

/** Resolves the import specifiers of the scanned files to scanned files or packages, the way the app's tsconfig does. Read-only. */
export class ModuleResolver {

    private readonly files: Set<string>
    private readonly aliases: PathAlias[] = []
    private baseUrl: string | undefined

    /**
     * @param {string} root - Path of the repo. Its `tsconfig.json` or `jsconfig.json` is read for `baseUrl` and `paths`.
     * @param {string[]} files - The scanned TSX/JSX files, relative to the repo. Only these can be the target of an import.
     */
    constructor(root: string, files: string[]) {

        this.files = new Set(files)

        this.readConfig(root)
    }

    /**
     * Resolves an import specifier.
     *
     * Rules:
     * - Relative specifiers and tsconfig aliases resolve to a scanned file (with `.tsx` or `.jsx`, or an `index` file in a folder), or are `unknown` when no scanned file matches.
     * - Anything else is a package, named by its first segment (two for `@scope/name`).
     *
     * @param {string} from - The importing file, relative to the repo.
     * @param {string} specifier - The specifier as written.
     *
     * @returns {ResolvedModule} What it points to.
     */
    resolve(from: string, specifier: string): ResolvedModule {

        const relative = specifier.startsWith('.')
        const candidates = this.candidatesOf(from, specifier)
        const file = candidates.map(candidate => this.findFile(candidate)).find(found => found !== undefined)

        if (file) return { kind: 'file', file }
        if (relative || candidates.length > 0 || /^[@~]\//.test(specifier)) return { kind: 'unknown' }

        return { kind: 'package', name: packageNameOf(specifier) }
    }

    /**
     * Maps a specifier to the path it stands for, without checking that anything exists there.
     *
     * @param {string} specifier - An aliased or relative-to-root specifier, such as `@/components/ui`.
     *
     * @returns {string | undefined} The path relative to the repo, or undefined when no alias or base URL applies.
     */
    directoryOf(specifier: string): string | undefined {

        return this.mappedPaths(specifier)[0]
    }

    /**
     * Reads `baseUrl` and `paths` from the first config file found. A missing or unreadable file means no aliases.
     *
     * @param {string} root - Path of the repo.
     */
    private readConfig(root: string): void {

        for (const name of CONFIG_FILES) {

            const { config } = ts.readConfigFile(joinNative(root, name), ts.sys.readFile)
            const options = config?.compilerOptions

            if (!options) continue

            this.baseUrl = typeof options.baseUrl === 'string' ? normalize(options.baseUrl) : undefined

            for (const [pattern, targets] of Object.entries<string[]>(options.paths ?? {})) {
                const star = pattern.indexOf('*')

                this.aliases.push({ prefix: star < 0 ? pattern : pattern.slice(0, star), suffix: star < 0 ? '' : pattern.slice(star + 1), wildcard: star >= 0, targets })
            }

            return
        }
    }

    /**
     * Gives the paths a specifier can stand for.
     *
     * @param {string} from - The importing file.
     * @param {string} specifier - The specifier.
     *
     * @returns {string[]} Paths relative to the repo, without extension. Empty for a package.
     */
    private candidatesOf(from: string, specifier: string): string[] {

        return specifier.startsWith('.') ? [join(dirname(from), specifier)] : this.mappedPaths(specifier)
    }

    /**
     * Applies the `paths` aliases, then the base URL.
     *
     * @param {string} specifier - The specifier.
     *
     * @returns {string[]} The paths it maps to.
     */
    private mappedPaths(specifier: string): string[] {

        const base = this.baseUrl ?? '.'
        const aliased = this.aliases.flatMap(alias => this.applyAlias(alias, specifier)).map(target => join(base, target))
        const fromBase = this.baseUrl !== undefined ? [join(this.baseUrl, specifier)] : []

        return [...aliased, ...fromBase]
    }

    /**
     * Applies one `paths` entry to a specifier.
     *
     * @param {PathAlias} alias - The entry.
     * @param {string} specifier - The specifier.
     *
     * @returns {string[]} The targets, with the `*` filled in. Empty when the pattern does not match.
     */
    private applyAlias(alias: PathAlias, specifier: string): string[] {

        if (!alias.wildcard) return specifier === alias.prefix ? alias.targets : []
        if (!specifier.startsWith(alias.prefix) || !specifier.endsWith(alias.suffix) || specifier.length < alias.prefix.length + alias.suffix.length) return []

        const captured = specifier.slice(alias.prefix.length, specifier.length - alias.suffix.length)

        return alias.targets.map(target => target.replace('*', captured))
    }

    /**
     * Finds the scanned file a path points to.
     *
     * @param {string} path - Path relative to the repo, without extension (or with it).
     *
     * @returns {string | undefined} The file, when there is one.
     */
    private findFile(path: string): string | undefined {

        const options = [path, ...EXTENSIONS.map(extension => `${path}${extension}`), ...EXTENSIONS.map(extension => `${path}/index${extension}`)]

        return options.find(option => this.files.has(option))
    }
}

/**
 * Gives the package name of a bare specifier.
 *
 * @param {string} specifier - e.g. `toto-react/dist/x` or `@scope/pkg/y`.
 *
 * @returns {string} e.g. `toto-react` or `@scope/pkg`.
 */
function packageNameOf(specifier: string): string {

    const segments = specifier.split('/')

    return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}
