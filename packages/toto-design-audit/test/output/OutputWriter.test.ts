import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { InventoryBuilder } from '../../src/inventory/InventoryBuilder.js'
import { Collection } from '../../src/model/Collection.js'
import { OutputInsideScannedRepoError } from '../../src/model/errors.js'
import { OutputWriter } from '../../src/output/OutputWriter.js'

describe('OutputWriter', () => {

    let folder: string

    beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'toto-audit-out-')) })
    afterEach(() => rmSync(folder, { recursive: true, force: true }))

    it('writes inventory.json and report.md into the output folder, creating it', async () => {
        const outputFolder = join(folder, 'nested', 'out')
        const inventory = new InventoryBuilder().build(new Collection())

        await new OutputWriter().write(inventory, join(folder, 'repo'), outputFolder)

        assert.equal(JSON.parse(readFileSync(join(outputFolder, 'inventory.json'), 'utf8')).schemaVersion, 2)
        assert.ok(readFileSync(join(outputFolder, 'report.md'), 'utf8').startsWith('# Design audit report'))
    })

    it('refuses to write inside the scanned repo and writes nothing', async () => {
        const repo = join(folder, 'repo')
        const inventory = new InventoryBuilder().build(new Collection())

        await assert.rejects(new OutputWriter().write(inventory, repo, join(repo, 'toto-design-audit')), OutputInsideScannedRepoError)
        await assert.rejects(new OutputWriter().write(inventory, repo, repo), OutputInsideScannedRepoError)
        assert.equal(existsSync(repo), false)
    })
})
