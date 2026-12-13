import { readdirSync, readFileSync } from 'node:fs'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { ComponentManifest } from '../../../packages/toto-design/scripts/manifests/model'

/** Finds node_modules/toto-design, from the app folder up. The bundler cannot resolve it, so it is looked up on disk. */
function findPackageRoot(): string {

    for (let folder = process.cwd(); folder !== dirname(folder); folder = dirname(folder)) {
        if (existsSync(join(folder, 'node_modules', 'toto-design', 'manifests'))) return join(folder, 'node_modules', 'toto-design')
    }

    throw new Error('toto-design is not installed, or has not been built: its manifests were not found.')
}

const packageRoot = findPackageRoot()

/** Every component manifest of toto-design, in name order. They were validated when toto-design was built. */
export function allManifests(): ComponentManifest[] {

    const files = readdirSync(join(packageRoot, 'manifests')).filter(file => file.endsWith('.json')).sort()

    return files.map(file => JSON.parse(readFileSync(join(packageRoot, 'manifests', file), 'utf8')) as ComponentManifest)
}

/** The manifest of one component, or undefined if there is none. */
export function manifestByName(name: string): ComponentManifest | undefined {

    return allManifests().find(manifest => manifest.name === name)
}

/** The manifests grouped by family, in the order the families first appear. */
export function manifestsByFamily(): { family: string, manifests: ComponentManifest[] }[] {

    const manifests = allManifests()

    return [...new Set(manifests.map(manifest => manifest.family))].map(family => ({ family, manifests: manifests.filter(manifest => manifest.family === family) }))
}

/** The source of an example file, as shown under the live example. */
export function exampleSource(file: string): string {

    return readFileSync(join(packageRoot, 'examples', file), 'utf8')
}
