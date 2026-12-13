import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ComponentAnalyzer } from '../components/ComponentAnalyzer.js'
import { CssCollector } from '../collect/CssCollector.js'
import { TsxCollector } from '../collect/TsxCollector.js'
import { InventoryBuilder } from '../inventory/InventoryBuilder.js'
import { Collection } from '../model/Collection.js'
import { AuditOptions, DEFAULT_COLOR_THRESHOLD } from '../model/AuditOptions.js'
import { SourceParseError } from '../model/errors.js'
import { Inventory } from '../model/inventory.js'
import { RepoScanner } from '../scan/RepoScanner.js'
import { TailwindResolver } from '../tailwind/TailwindResolver.js'

/** Audits a repo: finds its source files, collects what they hold and builds the inventory. Read-only. */
export class RepoAudit {

    private readonly scanner = new RepoScanner()
    private readonly cssCollector = new CssCollector()
    private readonly tsxCollector = new TsxCollector()
    private readonly componentAnalyzer = new ComponentAnalyzer()
    private readonly tailwindResolver = new TailwindResolver()
    private readonly inventoryBuilder = new InventoryBuilder()

    /**
     * Runs the audit.
     *
     * Rules:
     * - A file that fails to parse is listed as unresolved, with its location. The audit goes on with the other files.
     * - When Tailwind cannot be used (missing, not version 3, broken config), the reason is in the inventory and the rest of the audit is unaffected.
     *
     * @param {string} root - Path of the repo to audit.
     * @param {AuditOptions} options - What the user tuned. The color threshold defaults to 3.
     *
     * @returns {Promise<Inventory>} The inventory.
     *
     * @throws {ScanPathError} When the path is not a directory.
     */
    async run(root: string, options: AuditOptions = { colorThreshold: DEFAULT_COLOR_THRESHOLD }): Promise<Inventory> {

        const files = await this.scanner.scan(root)
        const collection = new Collection()

        for (const file of files.css) await this.collectFile(root, file, collection, (path, text) => this.cssCollector.collect(path, text))
        for (const file of files.components) await this.collectFile(root, file, collection, (path, text) => this.tsxCollector.collect(path, text))

        collection.components = this.componentAnalyzer.analyze(collection, root, files.components)
        collection.tailwind = await this.tailwindResolver.resolve(root, collection)

        return this.inventoryBuilder.build(collection, options)
    }

    /**
     * Reads a file and adds what the collector finds in it, recording a parse failure as unresolved.
     *
     * @param {string} root - Path of the repo.
     * @param {string} file - Path of the file relative to the repo.
     * @param {Collection} collection - Where to add what is found.
     * @param {(file: string, text: string) => Collection} collect - The collector for this kind of file.
     */
    private async collectFile(root: string, file: string, collection: Collection, collect: (file: string, text: string) => Collection): Promise<void> {

        const text = await readFile(join(root, file), 'utf8')

        try {
            collection.merge(collect(file, text))
        }
        catch (error) {
            if (!(error instanceof SourceParseError)) throw error

            collection.unresolved.push({ file, line: error.line, reason: error.message })
        }
    }
}
