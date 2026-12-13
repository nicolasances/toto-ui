import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const TOKEN_FILES = ['primitives.json', 'semantic.json']

/** The parsed token files. */
export interface TokenSources {
    primitives: unknown     // The content of primitives.json.
    semantic: unknown       // The content of semantic.json.
}

/**
 * Owns where the token files are read from and where the build output goes.
 */
export class TokenFiles {

    constructor(private readonly packageRoot: string) { }

    /**
     * Reads tokens/primitives.json and tokens/semantic.json.
     *
     * @returns {TokenSources} The parsed files.
     */
    read(): TokenSources {

        return { primitives: this.readJson('primitives.json'), semantic: this.readJson('semantic.json') }
    }

    /**
     * Writes the build output into dist/: the stylesheet, the preset, the catalog for the docs site and a copy of the token files.
     *
     * @param {string} css - The content of styles.css.
     * @param {string} presetSource - The content of tailwind-preset.js.
     * @param {unknown} catalog - The token catalog, written as tokens/catalog.json.
     */
    writeOutputs(css: string, presetSource: string, catalog: unknown): void {

        const tokensOut = join(this.packageRoot, 'dist', 'tokens')

        mkdirSync(tokensOut, { recursive: true })
        writeFileSync(join(this.packageRoot, 'dist', 'styles.css'), css)
        writeFileSync(join(this.packageRoot, 'dist', 'tailwind-preset.js'), presetSource)

        writeFileSync(join(tokensOut, 'catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`)

        for (const file of TOKEN_FILES) copyFileSync(join(this.packageRoot, 'tokens', file), join(tokensOut, file))
    }

    private readJson(file: string): unknown {

        return JSON.parse(readFileSync(join(this.packageRoot, 'tokens', file), 'utf8'))
    }
}
