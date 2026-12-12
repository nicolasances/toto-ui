import { existsSync, readFileSync, statSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import ignore, { Ignore } from 'ignore'
import { ScanPathError } from '../model/errors.js'

const SKIPPED_DIRECTORIES = ['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '__tests__', '__mocks__', 'test', 'tests', 'docs']
const TEST_FILE = /\.(test|spec)\.[a-z]+$/i

/** The source files of a repo that the audit reads. */
export interface SourceFiles {
    css: string[];              // CSS files, relative paths with forward slashes, sorted.
    components: string[];       // TSX and JSX files, relative paths with forward slashes, sorted.
}

/** Finds the files to audit in a repo. Read-only. */
export class RepoScanner {

    /**
     * Lists the CSS and TSX/JSX files of a repo.
     *
     * Rules:
     * - `node_modules`, build output (`.next`, `dist`, `build`, `out`), `coverage`, `docs` (design mockups are not app code), test folders and test files are skipped.
     * - Files matched by the `.gitignore` at the root of the repo are skipped.
     *
     * @param {string} root - Path of the repo.
     *
     * @returns {Promise<SourceFiles>} The files found.
     *
     * @throws {ScanPathError} When the path is not a directory.
     */
    async scan(root: string): Promise<SourceFiles> {

        if (!existsSync(root) || !statSync(root).isDirectory()) throw new ScanPathError(`Not a directory: ${root}`)

        const files: SourceFiles = { css: [], components: [] }

        await this.walk(root, '', this.loadGitignore(root), files)

        files.css.sort()
        files.components.sort()

        return files
    }

    /**
     * Reads the `.gitignore` at the root of the repo.
     *
     * @param {string} root - Path of the repo.
     *
     * @returns {Ignore} The matcher, empty when there is no `.gitignore`.
     */
    private loadGitignore(root: string): Ignore {

        const gitignorePath = join(root, '.gitignore')

        return ignore().add(existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '')
    }

    /**
     * Walks a directory recursively, adding the source files found.
     *
     * @param {string} root - Path of the repo.
     * @param {string} relativeDirectory - The directory to walk, relative to the repo, empty for the root.
     * @param {Ignore} gitignore - The `.gitignore` matcher.
     * @param {SourceFiles} files - Where to add the files found.
     */
    private async walk(root: string, relativeDirectory: string, gitignore: Ignore, files: SourceFiles): Promise<void> {

        const entries = await readdir(join(root, relativeDirectory), { withFileTypes: true })

        for (const entry of entries) {

            const relativePath = relativeDirectory ? `${relativeDirectory}/${entry.name}` : entry.name

            if (entry.isDirectory() && !SKIPPED_DIRECTORIES.includes(entry.name) && !gitignore.ignores(`${relativePath}/`)) await this.walk(root, relativePath, gitignore, files)
            if (entry.isFile() && !TEST_FILE.test(entry.name) && !gitignore.ignores(relativePath)) this.addIfSource(relativePath, files)
        }
    }

    /**
     * Adds a file to the right list when it is a CSS or TSX/JSX file.
     *
     * @param {string} relativePath - Path of the file relative to the repo.
     * @param {SourceFiles} files - Where to add it.
     */
    private addIfSource(relativePath: string, files: SourceFiles): void {

        if (relativePath.endsWith('.css')) files.css.push(relativePath)
        if (relativePath.endsWith('.tsx') || relativePath.endsWith('.jsx')) files.components.push(relativePath)
    }
}
