import { resolve } from 'node:path'
import { DEFAULT_COLOR_THRESHOLD } from '../model/AuditOptions.js'
import { UsageError } from '../model/errors.js'

const DEFAULT_OUTPUT_FOLDER = 'toto-design-audit'

/** What the user asked the command to do. */
export interface CliArguments {
    path: string;               // The repo to scan, as typed.
    outputFolder: string;       // Absolute path of the folder to write the results to.
    colorThreshold: number;     // CIEDE2000 distance under which colors are clustered. Defaults to 3.
}

/**
 * Parses the command line: `<path> [--out <dir>] [--color-threshold <n>]`.
 *
 * @param {string[]} argv - The arguments after the command name.
 *
 * @returns {CliArguments} The parsed arguments. The output folder defaults to `./toto-design-audit`.
 *
 * @throws {UsageError} When the path is missing or repeated, an option has no value, `--color-threshold` is not a number of 0 or more, or an option is unknown.
 */
export function parseCliArguments(argv: string[]): CliArguments {

    let path: string | undefined
    let outputFolder = DEFAULT_OUTPUT_FOLDER
    let colorThreshold = DEFAULT_COLOR_THRESHOLD

    for (let index = 0; index < argv.length; index++) {

        const argument = argv[index]

        if (argument === '--out') {
            const value = argv[++index]

            if (value === undefined) throw new UsageError('--out needs a folder')

            outputFolder = value
        }
        else if (argument.startsWith('--out=')) outputFolder = argument.slice('--out='.length)
        else if (argument === '--color-threshold') {
            const value = argv[++index]

            if (value === undefined) throw new UsageError('--color-threshold needs a number')

            colorThreshold = parseThreshold(value)
        }
        else if (argument.startsWith('--color-threshold=')) colorThreshold = parseThreshold(argument.slice('--color-threshold='.length))
        else if (argument.startsWith('-')) throw new UsageError(`Unknown option: ${argument}`)
        else if (path === undefined) path = argument
        else throw new UsageError(`Unexpected argument: ${argument}`)
    }

    if (path === undefined) throw new UsageError('Missing <path> of the repo to scan')

    return { path, outputFolder: resolve(outputFolder), colorThreshold }
}

/**
 * Reads the value of `--color-threshold`.
 *
 * @param {string} text - The value as typed.
 *
 * @returns {number} The threshold.
 *
 * @throws {UsageError} When it is not a number of 0 or more.
 */
function parseThreshold(text: string): number {

    const threshold = text.trim() === '' ? NaN : Number(text)

    if (!Number.isFinite(threshold) || threshold < 0) throw new UsageError(`--color-threshold must be a number of 0 or more, got: ${text}`)

    return threshold
}
