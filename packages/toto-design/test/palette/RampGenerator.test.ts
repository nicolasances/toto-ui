import assert from 'node:assert/strict'
import { Oklch } from '../../scripts/palette/Oklch.js'
import { RampGenerator, RAMP_STEPS, type RampStep } from '../../scripts/palette/RampGenerator.js'

describe('RampGenerator', () => {

    it('generates the steps 50 to 950', () => {
        const ramp = new RampGenerator().generate({ hue: 200, chroma: 0.1 })

        assert.deepEqual(Object.keys(ramp), [...RAMP_STEPS])
        assert.deepEqual([...RAMP_STEPS], ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'])
    })

    it('gets darker with every step', () => {
        const ramp = new RampGenerator().generate({ hue: 125, chroma: 0.2 })
        const lightness = RAMP_STEPS.map(step => Oklch.fromHex(ramp[step]).l)

        for (let i = 1; i < lightness.length; i++) assert.ok(lightness[i] < lightness[i - 1], `step ${RAMP_STEPS[i]} is not darker than ${RAMP_STEPS[i - 1]}`)
    })

    it('puts the anchor color exactly on its step', () => {
        const ramp = new RampGenerator().generate({ anchor: { step: '500', hex: '#00acc1' } })

        assert.equal(ramp['500'], '#00acc1')
    })

    it('keeps the hue of the anchor along the whole ramp', () => {
        const ramp = new RampGenerator().generate({ anchor: { step: '500', hex: '#00acc1' } })
        const hue = Oklch.fromHex('#00acc1').h

        for (const step of ['100', '300', '700', '900'] as RampStep[]) assert.ok(Math.abs(Oklch.fromHex(ramp[step]).h - hue) < 8, `step ${step} drifts in hue`)
    })

    it('keeps a neutral ramp neutral', () => {
        const ramp = new RampGenerator().generate({ hue: 0, chroma: 0 })

        for (const step of RAMP_STEPS) assert.ok(Oklch.fromHex(ramp[step]).c < 0.005)
    })
})
