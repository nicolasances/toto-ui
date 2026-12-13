import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** Finds node_modules/toto-design, from the app folder up. The bundler cannot resolve its non-exported files, so it is looked up on disk. */
function findPackageRoot(): string {

    for (let folder = process.cwd(); folder !== dirname(folder); folder = dirname(folder)) {
        if (existsSync(join(folder, 'node_modules', 'toto-design', 'manifests'))) return join(folder, 'node_modules', 'toto-design')
    }

    throw new Error('toto-design is not installed, or has not been built: its manifests were not found.')
}

/** The folder of the installed toto-design package. */
export const totoDesignRoot = findPackageRoot()

/**
 * Gives the version of the installed toto-design package, as shown on the home page.
 *
 * @returns {string} e.g. '0.2.3'.
 */
export function totoDesignVersion(): string {

    return JSON.parse(readFileSync(join(totoDesignRoot, 'package.json'), 'utf8')).version
}
