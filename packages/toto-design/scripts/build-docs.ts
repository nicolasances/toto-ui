import { fileURLToPath } from 'node:url'
import { AgentsMdGenerator } from './agents/AgentsMdGenerator.js'
import { ManifestError } from './manifests/errors.js'
import { ExportReader } from './manifests/ExportReader.js'
import { ManifestCoverage } from './manifests/ManifestCoverage.js'
import { ManifestFiles } from './manifests/ManifestFiles.js'

/**
 * Validates the component manifests and generates AGENTS.md from them.
 * Fails the build when a manifest is invalid, an export has no manifest, or an example file is missing.
 */
function main(): void {

    const files = new ManifestFiles(fileURLToPath(new URL('..', import.meta.url)))

    try {
        const manifests = files.readManifests()
        const coverage = new ManifestCoverage()

        coverage.checkExports(new ExportReader().read(files.readEntrySource()), manifests)
        coverage.checkExamples(manifests, files.readExampleFiles())

        files.writeAgentsMd(new AgentsMdGenerator().generate(manifests, files.readTokenMigration()))
    }
    catch (error) {
        if (!(error instanceof ManifestError)) throw error

        console.error(`Manifest build failed: ${error.message}`)
        process.exit(1)
    }
}

main()
