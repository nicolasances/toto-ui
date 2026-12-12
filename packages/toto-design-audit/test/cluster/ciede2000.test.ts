import assert from 'node:assert/strict'
import { deltaE2000, toLab } from '../../src/cluster/ciede2000.js'

describe('toLab', () => {

    it('converts white and black', () => {
        const white = toLab({ red: 255, green: 255, blue: 255, alpha: 1 })
        const black = toLab({ red: 0, green: 0, blue: 0, alpha: 1 })

        assert.ok(Math.abs(white.lightness - 100) < 0.01 && Math.abs(white.a) < 0.01 && Math.abs(white.b) < 0.01)
        assert.ok(Math.abs(black.lightness) < 0.01)
    })
})

describe('deltaE2000', () => {

    it('matches the reference pairs of Sharma, Wu and Dalal', () => {
        assert.ok(Math.abs(deltaE2000({ lightness: 50, a: 2.6772, b: -79.7751 }, { lightness: 50, a: 0, b: -82.7485 }) - 2.0425) < 0.0001)
        assert.ok(Math.abs(deltaE2000({ lightness: 50, a: 2.5, b: 0 }, { lightness: 73, a: 25, b: -18 }) - 27.1492) < 0.0001)
        assert.ok(Math.abs(deltaE2000({ lightness: 60.2574, a: -34.0099, b: 36.2677 }, { lightness: 60.4626, a: -34.1751, b: 39.4387 }) - 1.2644) < 0.0001)
    })

    it('is 0 for the same color and 100 between white and black', () => {
        const white = toLab({ red: 255, green: 255, blue: 255, alpha: 1 })
        const black = toLab({ red: 0, green: 0, blue: 0, alpha: 1 })

        assert.equal(deltaE2000(white, white), 0)
        assert.ok(Math.abs(deltaE2000(white, black) - 100) < 0.01)
    })
})
