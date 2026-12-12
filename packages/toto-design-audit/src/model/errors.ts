import { TailwindStatusKind } from './inventory.js'

/** A source file could not be parsed. */
export class SourceParseError extends Error {

    /**
     * @param {string} message - What went wrong, including the position when known.
     * @param {number} line - 1-based line of the failure.
     * @param {unknown} cause - The error thrown by the parser.
     */
    constructor(message: string, readonly line: number, cause?: unknown) {

        super(message, { cause })
        this.name = 'SourceParseError'
    }
}

/** Tailwind classes cannot be resolved for the repo: Tailwind is missing, is not version 3, or fails to run. */
export class TailwindUnavailableError extends Error {

    /**
     * @param {TailwindStatusKind} status - Why Tailwind cannot be used.
     * @param {string} message - What to tell the user.
     * @param {string | undefined} version - The installed Tailwind version, when one was found.
     * @param {unknown} cause - The underlying error, if any.
     */
    constructor(readonly status: Exclude<TailwindStatusKind, 'resolved'>, message: string, readonly version?: string, cause?: unknown) {

        super(message, { cause })
        this.name = 'TailwindUnavailableError'
    }
}

/** The command line arguments are invalid. */
export class UsageError extends Error {

    /**
     * @param {string} message - What is wrong with the arguments.
     */
    constructor(message: string) {

        super(message)
        this.name = 'UsageError'
    }
}

/** The path to scan does not exist or is not a directory. */
export class ScanPathError extends Error {

    /**
     * @param {string} message - What is wrong with the path.
     */
    constructor(message: string) {

        super(message)
        this.name = 'ScanPathError'
    }
}

/** The output folder is inside the scanned repo, which the audit must never write to. */
export class OutputInsideScannedRepoError extends Error {

    /**
     * @param {string} message - Which folders are involved.
     */
    constructor(message: string) {

        super(message)
        this.name = 'OutputInsideScannedRepoError'
    }
}
