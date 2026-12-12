import assert from 'node:assert/strict'
import { ScaleBuilder } from '../../src/cluster/ScaleBuilder.js'
import { ValueEntry } from '../../src/model/inventory.js'

/** Builds an entry with the given count. Locations are not relevant to scales. */
function entry(value: string, count: number): ValueEntry {

    return { value, count, sources: ['css'], locations: [] }
}

describe('ScaleBuilder', () => {

    it('sorts sizes by magnitude, not by count or text, and keeps the counts', () => {
        const scale = new ScaleBuilder().build([entry('13px', 1), entry('10px', 4), entry('100px', 2), entry('11px', 7), entry('12px', 9)])

        assert.deepEqual(scale, [{ value: '10px', count: 4 }, { value: '11px', count: 7 }, { value: '12px', count: 9 }, { value: '13px', count: 1 }, { value: '100px', count: 2 }])
    })

    it('puts rem and em next to their px equivalent at 16px per unit', () => {
        const scale = new ScaleBuilder().build([entry('1rem', 1), entry('15px', 1), entry('17px', 1), entry('0.5em', 1)])

        assert.deepEqual(scale.map(step => step.value), ['0.5em', '15px', '1rem', '17px'])
    })

    it('handles unitless numbers and negatives, and lists what is not a number last in text order', () => {
        const scale = new ScaleBuilder().build([entry('auto', 1), entry('-4px', 1), entry('50', 1), entry('0', 1), entry('100%', 1), entry('calc(1px + 2px)', 1)])

        assert.deepEqual(scale.map(step => step.value), ['-4px', '0', '50', '100%', 'auto', 'calc(1px + 2px)'])
    })
})
