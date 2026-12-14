import assert from 'node:assert/strict'
import { describe, it } from 'mocha'
import { sizeOf, variantOf } from '../../src/compat/roundButtonMapping'

describe('roundButtonMapping', () => {

    describe('variantOf', () => {
        it('maps primary to primary', () => assert.equal(variantOf('primary'), 'primary'))
        it('maps filled to filled', () => assert.equal(variantOf('filled'), 'filled'))
        it('maps secondary to ghost', () => assert.equal(variantOf('secondary'), 'ghost'))
        it('maps filledSecondary to filled', () => assert.equal(variantOf('filledSecondary'), 'filled'))
        it('maps menu to ghost', () => assert.equal(variantOf('menu'), 'ghost'))
    })

    describe('sizeOf', () => {
        it('maps xs to s', () => assert.equal(sizeOf('xs'), 's'))
        it('maps s to s', () => assert.equal(sizeOf('s'), 's'))
        it('maps m to m', () => assert.equal(sizeOf('m'), 'm'))
        it('maps car to m', () => assert.equal(sizeOf('car'), 'm'))
        it('makes a button without size medium', () => assert.equal(sizeOf(undefined), 'm'))
    })
})
