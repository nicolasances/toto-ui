import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import postcss, { AcceptedPlugin } from 'postcss'
import { TailwindUnavailableError } from '../model/errors.js'

const SUPPORTED_MAJOR = 3
const CONFIG_FILES = ['tailwind.config.js', 'tailwind.config.cjs', 'tailwind.config.mjs', 'tailwind.config.ts']
const UTILITY_LAYERS = '@tailwind components;\n@tailwind utilities;'

type TailwindConfig = Record<string, unknown> & { content?: unknown }
type TailwindPlugin = (config: TailwindConfig) => AcceptedPlugin

/** The Tailwind 3 installed in the audited app, loaded with the config of the app. It is the app's own code that generates the CSS. */
export class TailwindEngine {

    private constructor(readonly version: string, private readonly plugin: TailwindPlugin, private readonly config: TailwindConfig) { }

    /**
     * Opens the Tailwind installed in the app.
     *
     * @param {string} appPath - Path of the audited app, absolute or relative to the working directory.
     *
     * @returns {TailwindEngine} The engine.
     *
     * @throws {TailwindUnavailableError} When Tailwind is not installed, is not version 3, or its config cannot be loaded.
     */
    static open(appPath: string): TailwindEngine {

        const root = resolve(appPath)
        const require = createRequire(join(root, 'package.json'))
        const packageFolder = TailwindEngine.findInstalledPackage(require)

        if (!packageFolder) throw new TailwindUnavailableError('not-installed', `Tailwind CSS is not installed in ${root}: Tailwind classes were not resolved.`)

        const version = JSON.parse(readFileSync(join(packageFolder, 'package.json'), 'utf8')).version as string
        const major = Number(version.split('.')[0])

        if (major !== SUPPORTED_MAJOR) throw new TailwindUnavailableError('unsupported', `Tailwind ${major} not supported (found ${version}): only Tailwind ${SUPPORTED_MAJOR} is. Tailwind classes were not resolved.`, version)

        try {
            const configFile = CONFIG_FILES.map(name => join(root, name)).find(path => existsSync(path))
            const config = configFile ? require(join(packageFolder, 'loadConfig.js'))(configFile) as TailwindConfig : {}

            return new TailwindEngine(version, require(packageFolder) as TailwindPlugin, config)
        }
        catch (error) {
            throw new TailwindUnavailableError('failed', `Cannot load Tailwind ${version} with the config of the app: ${(error as Error).message}. Tailwind classes were not resolved.`, version, error)
        }
    }

    /**
     * Generates the CSS of the utilities found in a text, with the config of the app.
     *
     * @param {string} content - Text holding class names, separated by whitespace or embedded in code.
     *
     * @returns {Promise<string>} The generated CSS.
     *
     * @throws {TailwindUnavailableError} When Tailwind fails.
     */
    async generate(content: string): Promise<string> {

        try {
            const config = { ...this.config, content: [{ raw: content, extension: 'html' }] }
            const result = await postcss([this.plugin(config)]).process(UTILITY_LAYERS, { from: undefined })

            return result.css
        }
        catch (error) {
            throw new TailwindUnavailableError('failed', `Tailwind ${this.version} failed to generate CSS: ${(error as Error).message}. Tailwind classes were not resolved.`, this.version, error)
        }
    }

    /**
     * Lists the `content` entries of the app config that point into `node_modules`: the dependencies whose classes the app's Tailwind generates.
     *
     * @returns {string[]} The glob patterns as written in the config, without negated ones.
     */
    dependencyContentGlobs(): string[] {

        const content = this.config.content
        const entries = Array.isArray(content) ? content : (content as { files?: unknown[] } | undefined)?.files ?? []

        return entries.filter((entry): entry is string => typeof entry === 'string' && entry.includes('node_modules') && !entry.startsWith('!'))
    }

    /**
     * Finds the folder of the `tailwindcss` package as the app would resolve it.
     *
     * @param {NodeRequire} require - A require anchored in the app.
     *
     * @returns {string | undefined} The folder, or undefined when it is not installed.
     */
    private static findInstalledPackage(require: NodeRequire): string | undefined {

        const folder = (require.resolve.paths('tailwindcss') ?? []).map(path => join(path, 'tailwindcss')).find(path => existsSync(join(path, 'package.json')))

        return folder && dirname(join(folder, 'package.json'))
    }
}
