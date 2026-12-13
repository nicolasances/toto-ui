import assert from 'node:assert/strict'
import { InventoryReader, UnknownSchemaVersionError } from '../../scripts/propose/InventoryReader.js'

describe('InventoryReader', () => {

    it('returns the inventory when the schemaVersion is the supported one', () => {
        const inventory = new InventoryReader().parse(JSON.stringify({ schemaVersion: 4, values: {} }))

        assert.equal(inventory.schemaVersion, 4)
    })

    it('stops with a clear message on a schemaVersion it does not know', () => {
        assert.throws(() => new InventoryReader().parse(JSON.stringify({ schemaVersion: 5 })), (error: Error) => error instanceof UnknownSchemaVersionError && /5/.test(error.message) && /4/.test(error.message))
    })

    it('stops when the schemaVersion is missing', () => {
        assert.throws(() => new InventoryReader().parse('{}'), UnknownSchemaVersionError)
    })
})
