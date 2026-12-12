import { RepoAudit } from './audit/RepoAudit.js'
import { parseCliArguments } from './cli/CliArguments.js'
import { OutputInsideScannedRepoError, ScanPathError, UsageError } from './model/errors.js'
import { OutputWriter } from './output/OutputWriter.js'

const USAGE = 'Usage: toto-design-audit <path> [--out <dir>] [--color-threshold <n>]'
const EXIT_FAILURE = 1
const EXIT_USAGE = 2

/**
 * Runs the command: parses the arguments, audits the repo and writes the results.
 * This is the only place that decides what a failure means for the exit code.
 */
async function main(): Promise<void> {

    try {
        const { path, outputFolder, colorThreshold } = parseCliArguments(process.argv.slice(2))
        const inventory = await new RepoAudit().run(path, { colorThreshold })

        await new OutputWriter().write(inventory, path, outputFolder)

        if (inventory.tailwind.status !== 'resolved') console.warn(inventory.tailwind.message)

        console.log(`Audit written to ${outputFolder} (${inventory.unresolved.length} unresolved)`)
    }
    catch (error) {
        if (error instanceof UsageError) {
            console.error(`${error.message}\n${USAGE}`)
            process.exitCode = EXIT_USAGE
        }
        else if (error instanceof ScanPathError || error instanceof OutputInsideScannedRepoError) {
            console.error(error.message)
            process.exitCode = EXIT_FAILURE
        }
        else {
            console.error(error)
            process.exitCode = EXIT_FAILURE
        }
    }
}

await main()
