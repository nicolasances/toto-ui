import { resolve } from 'node:path'
import { UsageError } from '../model/errors.js'

const DEFAULT_OUTPUT_FOLDER = 'toto-design-audit'

/** What the user asked the command to do. */
export interface CliArguments {
    path: string;               // The repo to scan, as typed.
    outputFolder: string;       // Absolute path of the folder to write the results to.
}

/**
 * Parses the command line: `<path> [--out <dir>]`.
 *
 * @param {string[]} argv - The arguments after the command name.
 *
 * @returns {CliArguments} The parsed arguments. The output folder defaults to `./toto-design-audit`.
 *
 * @throws {UsageError} When the path is missing or repeated, `--out` has no value, or an option is unknown.
 */
export function parseCliArguments(argv: string[]): CliArguments {

    let path: string | undefined
    let outputFolder = DEFAULT_OUTPUT_FOLDER

    for (let index = 0; index < argv.length; index++) {

        const argument = argv[index]

        if (argument === '--out') {
            const value = argv[++index]

            if (value === undefined) throw new UsageError('--out needs a folder')

            outputFolder = value
        }
        else if (argument.startsWith('--out=')) outputFolder = argument.slice('--out='.length)
        else if (argument.startsWith('-')) throw new UsageError(`Unknown option: ${argument}`)
        else if (path === undefined) path = argument
        else throw new UsageError(`Unexpected argument: ${argument}`)
    }

    if (path === undefined) throw new UsageError('Missing <path> of the repo to scan')

    return { path, outputFolder: resolve(outputFolder) }
}
