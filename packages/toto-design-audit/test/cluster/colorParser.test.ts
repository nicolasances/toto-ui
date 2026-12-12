import assert from 'node:assert/strict'
import { parseColor } from '../../src/cluster/colorParser.js'

describe('parseColor', () => {

    it('reads 6, 3, 8 and 4 digit hex colors', () => {
        assert.deepEqual(parseColor('#5ddef4'), { red: 93, green: 222, blue: 244, alpha: 1 })
        assert.deepEqual(parseColor('#fff'), { red: 255, green: 255, blue: 255, alpha: 1 })
        assert.deepEqual(parseColor('#00000080'), { red: 0, green: 0, blue: 0, alpha: 0.502 })
        assert.deepEqual(parseColor('#0008'), { red: 0, green: 0, blue: 0, alpha: 0.533 })
    })

    it('reads rgb and rgba in the comma and the space syntax, with the alpha after a slash or a comma', () => {
        assert.deepEqual(parseColor('rgb(0 0 0 / 0.5)'), { red: 0, green: 0, blue: 0, alpha: 0.5 })
        assert.deepEqual(parseColor('rgba(0, 0, 0, 0.1)'), { red: 0, green: 0, blue: 0, alpha: 0.1 })
        assert.deepEqual(parseColor('rgb(255, 128, 0)'), { red: 255, green: 128, blue: 0, alpha: 1 })
        assert.deepEqual(parseColor('rgb(0 0 0 / 50%)'), { red: 0, green: 0, blue: 0, alpha: 0.5 })
    })

    it('reads hsl and hsla', () => {
        assert.deepEqual(parseColor('hsl(0 100% 50%)'), { red: 255, green: 0, blue: 0, alpha: 1 })
        assert.deepEqual(parseColor('hsla(120, 100%, 25%, 0.4)'), { red: 0, green: 128, blue: 0, alpha: 0.4 })
    })

    it('gives undefined for what it cannot read: variables, other color functions, keywords and triples', () => {
        assert.equal(parseColor('hsl(var(--primary))'), undefined)
        assert.equal(parseColor('var(--x)'), undefined)
        assert.equal(parseColor('oklch(0.5 0.1 200)'), undefined)
        assert.equal(parseColor('transparent'), undefined)
        assert.equal(parseColor('currentcolor'), undefined)
        assert.equal(parseColor('0 0% 3.9%'), undefined)
        assert.equal(parseColor('#12'), undefined)
    })
})
