import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ModuleResolver } from './ModuleResolver.js'

/** Reads shadcn's `components.json` to tell where the shadcn components of the app live. */
export class ShadcnConfig {

    /**
     * @param {string} root - Path of the repo.
     * @param {ModuleResolver} resolver - Maps the aliases of `components.json` to paths.
     */
    constructor(private readonly root: string, private readonly resolver: ModuleResolver) { }

    /**
     * Gives the folder of the shadcn components.
     *
     * Rules:
     * - There is one only when `components.json` exists. Without it, nothing is called shadcn.
     * - It is the `ui` alias, or the `components` alias plus `/ui` when there is no `ui` alias.
     *
     * @returns {string | undefined} The folder relative to the repo, or undefined.
     */
    uiDirectory(): string | undefined {

        const path = join(this.root, 'components.json')

        if (!existsSync(path)) return undefined

        const aliases = this.readAliases(path)
        const alias = aliases.ui ?? (aliases.components ? `${aliases.components}/ui` : undefined)

        return alias ? this.resolver.directoryOf(alias) : undefined
    }

    /**
     * Reads the `aliases` of the file. A file that is not valid JSON has none.
     *
     * @param {string} path - Path of `components.json`.
     *
     * @returns {{ ui?: string; components?: string }} The aliases.
     */
    private readAliases(path: string): { ui?: string; components?: string } {

        try {
            return JSON.parse(readFileSync(path, 'utf8')).aliases ?? {}
        }
        catch {
            return {}
        }
    }
}
