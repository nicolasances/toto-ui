import { readFile } from 'node:fs/promises'
import fastGlob from 'fast-glob'

const NODE_MODULES = 'node_modules/'
const COMMENT_OR_STRING = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|(")((?:\\.|[^"\\\n])*)"|(')((?:\\.|[^'\\\n])*)'|(`)((?:\\[\s\S]|[^`\\])*)`/g

/** One place in a dependency where a class is written. */
export interface DependencyLocation {
    file: string;       // Path of the file relative to the audited app, e.g. `node_modules/toto-react/dist/index.js`.
    line: number;       // 1-based line number.
}

/** The class-carrying text of one dependency. */
export class DependencyPackage {

    private readonly index = new Map<string, DependencyLocation[]>()
    private readonly literals: string[] = []

    /**
     * @param {string} name - The package name.
     * @param {string[]} files - The files of the package matched by the globs, sorted.
     */
    constructor(readonly name: string, readonly files: string[]) { }

    /** The text of every string literal of the package, which is where class names live. Identifiers and comments are left out. */
    get classText(): string {

        return this.literals.join('\n')
    }

    /**
     * Records the string literals of a file and where each word of them is.
     *
     * @param {string} file - Path of the file relative to the audited app.
     * @param {string} source - The content of the file.
     */
    addSource(file: string, source: string): void {

        for (const literal of source.matchAll(COMMENT_OR_STRING)) {

            const text = literal[2] ?? literal[4] ?? literal[6]

            if (text === undefined) continue

            const firstLine = source.slice(0, literal.index).split('\n').length

            this.literals.push(text)

            for (const [offset, lineText] of text.split('\n').entries()) for (const word of lineText.split(/\s+/).filter(candidate => candidate.length > 0)) this.remember(word, { file, line: firstLine + offset })
        }
    }

    /**
     * Tells where a class is written.
     *
     * @param {string} className - The class name as written.
     *
     * @returns {DependencyLocation[]} Every place, in the order of the files and lines. Empty when the class is not written as a separate word.
     */
    locate(className: string): DependencyLocation[] {

        return this.index.get(className) ?? []
    }

    private remember(word: string, location: DependencyLocation): void {

        const known = this.index.get(word) ?? []

        known.push(location)
        this.index.set(word, known)
    }
}

/** Reads the dependency files that the Tailwind `content` setting of an app includes. Read-only. */
export class DependencySources {

    /**
     * @param {string} root - Path of the audited app. The globs are relative to it.
     */
    constructor(private readonly root: string) { }

    /**
     * Reads the files matched by the globs and groups them per package.
     *
     * @param {string[]} globs - Glob patterns pointing into `node_modules`, as written in the Tailwind config.
     *
     * @returns {Promise<DependencyPackage[]>} One entry per package, sorted by name.
     */
    async read(globs: string[]): Promise<DependencyPackage[]> {

        if (globs.length === 0) return []

        const files = (await fastGlob(globs, { cwd: this.root, onlyFiles: true, dot: false })).map(file => file.replace(/^\.\//, '')).sort()
        const packages = new Map<string, DependencyPackage>()

        for (const file of files) {

            const name = DependencySources.packageOf(file)

            if (!name) continue

            const dependency = packages.get(name) ?? new DependencyPackage(name, [])

            dependency.files.push(file)
            packages.set(name, dependency)
        }

        for (const dependency of packages.values()) for (const file of dependency.files) dependency.addSource(file, await readFile(`${this.root}/${file}`, 'utf8'))

        return [...packages.values()].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
    }

    /**
     * Gives the package a file belongs to: the folder after the last `node_modules/`, with its scope when it has one.
     *
     * @param {string} file - Path of the file relative to the app.
     *
     * @returns {string | undefined} The package name, or undefined when the path is not inside `node_modules`.
     */
    static packageOf(file: string): string | undefined {

        const start = file.lastIndexOf(NODE_MODULES)

        if (start === -1) return undefined

        const [first, second] = file.slice(start + NODE_MODULES.length).split('/')

        return first.startsWith('@') ? `${first}/${second}` : first
    }
}
