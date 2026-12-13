import assert from 'node:assert/strict'
import { ProposalCoverage } from '../../scripts/propose/ProposalCoverage.js'
import type { InventoryValues } from '../../scripts/propose/InventoryReader.js'

const inventory: InventoryValues = {
    schemaVersion: 4,
    values: {
        color: [{ value: '#00acc1', count: 10 }, { value: '#123456', count: 1 }],
        fontSize: [{ value: '12px', count: 5 }, { value: '10.5px', count: 1 }],
    },
}

describe('ProposalCoverage', () => {

    it('reports no gaps when every inventory value appears in the proposal', () => {
        const proposal = '| `#00acc1` | kept |\n| `#123456` | dropped: used once |\n| `12px` | kept |\n| `10.5px` | dropped |'

        assert.deepEqual(new ProposalCoverage().missing(inventory, proposal), [])
    })

    it('lists the values of the inventory that the proposal neither maps nor drops', () => {
        const proposal = '| `#00acc1` | kept |\n| `12px` | kept |'

        assert.deepEqual(new ProposalCoverage().missing(inventory, proposal), [{ kind: 'color', value: '#123456' }, { kind: 'fontSize', value: '10.5px' }])
    })
})
