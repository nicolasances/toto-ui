import assert from 'node:assert/strict'
import { CssWriter } from '../../scripts/tokens/CssWriter.js'
import { TokenSet } from '../../scripts/tokens/model.js'

const set: TokenSet = {
    primitives: [{ path: ['color', 'black-a50'], name: 'color.black-a50', type: 'color', layer: 'primitive', value: 'rgba(0, 0, 0, 0.5)' }],
    semantic: [
        { path: ['color', 'text', 'muted'], name: 'color.text.muted', type: 'color', layer: 'semantic', value: 'rgba(0, 0, 0, 0.5)' },
        { path: ['fontFamily', 'base'], name: 'fontFamily.base', type: 'fontFamily', layer: 'semantic', value: 'Comfortaa, sans-serif' },
    ],
}

describe('CssWriter', () => {

    it('writes one custom property per semantic token with the resolved value', () => {
        const css = new CssWriter().write(set)

        assert.match(css, /--tds-color-text-muted: rgba\(0, 0, 0, 0\.5\);/)
        assert.match(css, /--tds-font-family-base: Comfortaa, sans-serif;/)
        assert.equal(css.match(/--tds-[\w-]+:/g)?.length, 2)
    })

    it('does not write primitives', () => {
        assert.doesNotMatch(new CssWriter().write(set), /black-a50/)
    })

    it('declares the variables on :root', () => {
        assert.match(new CssWriter().write(set), /:root \{[^}]*--tds-color-text-muted/)
    })

    it('sets the base font family on the body from the base font token', () => {
        assert.match(new CssWriter().write(set), /body \{\s*font-family: var\(--tds-font-family-base\);/)
    })
})
