import { ComponentManifest } from './model.js'
import { ManifestCoverageError, MissingExampleError } from './errors.js'

/**
 * Checks that the manifests and the package agree: every export has a manifest, and every example file exists.
 */
export class ManifestCoverage {

    /**
     * Checks that each exported component has a manifest, and that each manifest describes an exported component.
     *
     * @param {string[]} exportNames - The component names exported by src/index.ts.
     * @param {ComponentManifest[]} manifests - The validated manifests.
     *
     * @throws {ManifestCoverageError} Naming the components that have no manifest, or the manifests that have no component.
     */
    checkExports(exportNames: string[], manifests: ComponentManifest[]): void {

        const documented = manifests.map(manifest => manifest.name)
        const withoutManifest = exportNames.filter(name => !documented.includes(name))
        const withoutComponent = documented.filter(name => !exportNames.includes(name))

        if (withoutManifest.length > 0) throw new ManifestCoverageError(`Exported without a manifest: ${withoutManifest.join(', ')}. Add manifests/<Component>.json for each.`)
        if (withoutComponent.length > 0) throw new ManifestCoverageError(`Manifest without an exported component: ${withoutComponent.join(', ')}.`)
    }

    /**
     * Checks that every example a manifest refers to is a file in examples/.
     *
     * @param {ComponentManifest[]} manifests - The validated manifests.
     * @param {string[]} exampleFiles - The file names found in examples/.
     *
     * @throws {MissingExampleError} Naming the manifest and the missing file.
     */
    checkExamples(manifests: ComponentManifest[], exampleFiles: string[]): void {

        for (const manifest of manifests) {

            const missing = manifest.examples.find(example => !exampleFiles.includes(example.file))

            if (missing) throw new MissingExampleError(`Manifest ${manifest.name} refers to examples/${missing.file}, which does not exist.`)
        }
    }
}
