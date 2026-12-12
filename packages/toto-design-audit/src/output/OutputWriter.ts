import { mkdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve, isAbsolute } from 'node:path'
import { OutputInsideScannedRepoError } from '../model/errors.js'
import { Inventory } from '../model/inventory.js'
import { ReportRenderer } from './ReportRenderer.js'

const INVENTORY_FILE = 'inventory.json'
const REPORT_FILE = 'report.md'

/** Writes the audit results to disk. Owns the names and the format of the output files. */
export class OutputWriter {

    private readonly reportRenderer = new ReportRenderer()

    /**
     * Writes `inventory.json` and `report.md` to the output folder, creating it if needed.
     *
     * Rules:
     * - Never writes inside the scanned repo: the audit is read-only.
     *
     * @param {Inventory} inventory - The inventory to write.
     * @param {string} scannedRoot - Path of the scanned repo.
     * @param {string} outputFolder - Where to write the files.
     *
     * @throws {OutputInsideScannedRepoError} When the output folder is the scanned repo or inside it.
     */
    async write(inventory: Inventory, scannedRoot: string, outputFolder: string): Promise<void> {

        this.assertOutsideRepo(scannedRoot, outputFolder)

        await mkdir(outputFolder, { recursive: true })

        await writeFile(join(outputFolder, INVENTORY_FILE), JSON.stringify(inventory, null, 2) + '\n')
        await writeFile(join(outputFolder, REPORT_FILE), this.reportRenderer.render(inventory))
    }

    /**
     * Checks that the output folder is not the scanned repo or inside it.
     *
     * @param {string} scannedRoot - Path of the scanned repo.
     * @param {string} outputFolder - The output folder.
     *
     * @throws {OutputInsideScannedRepoError} When it is.
     */
    private assertOutsideRepo(scannedRoot: string, outputFolder: string): void {

        const fromRepoToOutput = relative(resolve(scannedRoot), resolve(outputFolder))
        const isInside = fromRepoToOutput === '' || (!fromRepoToOutput.startsWith('..') && !isAbsolute(fromRepoToOutput))

        if (isInside) throw new OutputInsideScannedRepoError(`The output folder ${resolve(outputFolder)} is inside the scanned repo ${resolve(scannedRoot)}. The audit never writes into the scanned repo: use --out to choose another folder.`)
    }
}
