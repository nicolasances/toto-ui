import assert from 'node:assert/strict'
import { TokenParser } from '../../scripts/tokens/TokenParser.js'
import { TokenResolver } from '../../scripts/tokens/TokenResolver.js'
import { BrokenReferenceError, CircularReferenceError, TypeMismatchError } from '../../scripts/tokens/errors.js'

/** Parses a token tree as primitives and resolves it. */
function resolve(tree: unknown) {

    return new TokenResolver().resolve(new TokenParser().parse(tree, 'primitive'))
}

describe('TokenResolver', () => {

    it('resolves a reference to the value of the referenced token', () => {
        const tokens = resolve({ color: { $type: 'color', cyan: { $value: '#006064' }, brand: { $value: '{color.cyan}' } } })

        assert.equal(tokens.find(token => token.name === 'color.brand')?.value, '#006064')
    })

    it('records the referenced token on a token that is entirely one reference', () => {
        const tokens = resolve({ color: { $type: 'color', cyan: { $value: '#006064' }, brand: { $value: '{color.cyan}' } } })

        assert.equal(tokens.find(token => token.name === 'color.brand')?.reference, 'color.cyan')
        assert.equal(tokens.find(token => token.name === 'color.cyan')?.reference, undefined)
    })

    it('records no reference when the reference is only part of the value', () => {
        const tokens = resolve({ color: { $type: 'color', shade: { $value: 'rgba(0, 0, 0, 0.5)' } }, shadow: { $type: 'shadow', card: { $value: '0 1px 2px {color.shade}' } } })

        assert.equal(tokens.find(token => token.name === 'shadow.card')?.reference, undefined)
    })

    it('resolves chains of references', () => {
        const tokens = resolve({ color: { $type: 'color', a: { $value: '#111111' }, b: { $value: '{color.a}' }, c: { $value: '{color.b}' } } })

        assert.equal(tokens.find(token => token.name === 'color.c')?.value, '#111111')
    })

    it('resolves references embedded in a string value', () => {
        const tokens = resolve({ color: { $type: 'color', shade: { $value: 'rgba(0, 0, 0, 0.5)' } }, shadow: { $type: 'shadow', card: { $value: '0 1px 2px {color.shade}' } } })

        assert.equal(tokens.find(token => token.name === 'shadow.card')?.value, '0 1px 2px rgba(0, 0, 0, 0.5)')
    })

    it('formats numbers and font family lists as CSS values', () => {
        const tokens = resolve({ fontWeight: { $type: 'fontWeight', bold: { $value: 700 } }, fontFamily: { $type: 'fontFamily', base: { $value: ['Comfortaa', 'Open Sans', 'sans-serif'] } } })

        assert.equal(tokens.find(token => token.name === 'fontWeight.bold')?.value, '700')
        assert.equal(tokens.find(token => token.name === 'fontFamily.base')?.value, 'Comfortaa, "Open Sans", sans-serif')
    })

    it('fails naming the token and the target when a reference is broken', () => {
        assert.throws(() => resolve({ color: { $type: 'color', brand: { $value: '{color.missing}' } } }), (error: Error) => error instanceof BrokenReferenceError && error.message.includes('color.brand') && error.message.includes('color.missing'))
    })

    it('fails when references form a cycle', () => {
        assert.throws(() => resolve({ color: { $type: 'color', a: { $value: '{color.b}' }, b: { $value: '{color.a}' } } }), (error: Error) => error instanceof CircularReferenceError && error.message.includes('color.a'))
    })

    it('fails when a token references a token of a different type', () => {
        assert.throws(() => resolve({ spacing: { $type: 'dimension', one: { $value: '4px' } }, color: { $type: 'color', brand: { $value: '{spacing.one}' } } }), (error: Error) => error instanceof TypeMismatchError && error.message.includes('color.brand'))
    })
})
