import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ComponentManifest } from './model.js'
import { TokenMigrationRule } from '../tokens/model.js'
import { ManifestValidator } from './ManifestValidator.js'

/**
 * Owns where manifests, examples and the entry file are read from, and where AGENTS.md is written.
 */
export class ManifestFiles {

    constructor(private readonly packageRoot: string) { }

    /**
     * Reads and validates every manifests/*.json.
     *
     * @returns {ComponentManifest[]} The manifests, in file name order.
     *
     * @throws {InvalidManifestError} When a manifest does not match the schema.
     */
    readManifests(): ComponentManifest[] {

        const validator = new ManifestValidator()
        const files = readdirSync(join(this.packageRoot, 'manifests')).filter(file => file.endsWith('.json')).sort()

        return files.map(file => validator.validate(JSON.parse(readFileSync(join(this.packageRoot, 'manifests', file), 'utf8')), file))
    }

    /**
     * Reads the old to new names of the renamed color tokens from tokens/migration.json.
     *
     * @returns {TokenMigrationRule[]} The rules, in file order.
     */
    readTokenMigration(): TokenMigrationRule[] {

        return JSON.parse(readFileSync(join(this.packageRoot, 'tokens', 'migration.json'), 'utf8')).color
    }

    /**
     * @returns {string[]} The file names in examples/.
     */
    readExampleFiles(): string[] {

        return readdirSync(join(this.packageRoot, 'examples'))
    }

    /**
     * @returns {string} The source of src/index.ts.
     */
    readEntrySource(): string {

        return readFileSync(join(this.packageRoot, 'src', 'index.ts'), 'utf8')
    }

    /**
     * Writes AGENTS.md at the root of the package, where agents find it in node_modules/toto-design.
     *
     * @param {string} content - The content of AGENTS.md.
     */
    writeAgentsMd(content: string): void {

        writeFileSync(join(this.packageRoot, 'AGENTS.md'), content)
    }
}
