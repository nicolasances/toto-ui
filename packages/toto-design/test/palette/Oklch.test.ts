import assert from 'node:assert/strict'
import { Oklch } from '../../scripts/palette/Oklch.js'

describe('Oklch', () => {

    it('converts white and black', () => {
        const white = Oklch.fromHex('#ffffff')
        const black = Oklch.fromHex('#000000')

        assert.ok(Math.abs(white.l - 1) < 0.001 && white.c < 0.001)
        assert.ok(black.l < 0.001)
    })

    it('round-trips hex colors', () => {
        for (const hex of ['#00acc1', '#dc2626', '#84cc16', '#083344', '#f5f5f5']) {
            assert.equal(Oklch.toHex(Oklch.fromHex(hex)), hex)
        }
    })

    it('reduces chroma, keeping lightness and hue, when a color is outside sRGB', () => {
        const hex = Oklch.toHex({ l: 0.95, c: 0.4, h: 200 })
        const back = Oklch.fromHex(hex)

        assert.match(hex, /^#[0-9a-f]{6}$/)
        assert.ok(Math.abs(back.l - 0.95) < 0.02)
        assert.ok(Math.abs(back.h - 200) < 5)
    })
})
