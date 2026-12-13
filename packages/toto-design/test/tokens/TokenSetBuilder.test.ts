import assert from 'node:assert/strict'
import { TokenSetBuilder } from '../../scripts/tokens/TokenSetBuilder.js'
import { BrokenReferenceError, DuplicateTokenError, MissingRequiredTokenError, RawValueInSemanticError } from '../../scripts/tokens/errors.js'

const primitives = {
    color: { $type: 'color', cyan: { 800: { $value: '#006064' } } },
    fontFamily: { $type: 'fontFamily', comfortaa: { $value: ['Comfortaa', 'sans-serif'] } },
}

const semantic = {
    color: { $type: 'color', action: { primary: { $value: '{color.cyan.800}' } } },
    fontFamily: { $type: 'fontFamily', base: { $value: '{fontFamily.comfortaa}' } },
}

describe('TokenSetBuilder', () => {

    it('separates resolved primitives from resolved semantic tokens', () => {
        const set = new TokenSetBuilder().build(primitives, semantic)

        assert.deepEqual(set.primitives.map(token => token.name), ['color.cyan.800', 'fontFamily.comfortaa'])
        assert.deepEqual(set.semantic.map(token => token.name), ['color.action.primary', 'fontFamily.base'])
        assert.equal(set.semantic[0].value, '#006064')
    })

    it('allows a semantic token to reference a primitive that is declared later in the file order', () => {
        const set = new TokenSetBuilder().build(primitives, semantic)

        assert.equal(set.semantic[1].value, 'Comfortaa, sans-serif')
    })

    it('fails naming the token when a semantic token holds a raw value', () => {
        const rawSemantic = { ...semantic, color: { $type: 'color', action: { primary: { $value: '#006064' } } } }

        assert.throws(() => new TokenSetBuilder().build(primitives, rawSemantic), (error: Error) => error instanceof RawValueInSemanticError && error.message.includes('color.action.primary'))
    })

    it('fails when a semantic token mixes a reference with other text', () => {
        const mixed = { ...semantic, color: { $type: 'color', action: { primary: { $value: 'rgb({color.cyan.800})' } } } }

        assert.throws(() => new TokenSetBuilder().build(primitives, mixed), RawValueInSemanticError)
    })

    it('fails naming the token when a semantic reference is broken', () => {
        const broken = { ...semantic, color: { $type: 'color', action: { primary: { $value: '{color.cyan.900}' } } } }

        assert.throws(() => new TokenSetBuilder().build(primitives, broken), (error: Error) => error instanceof BrokenReferenceError && error.message.includes('color.action.primary'))
    })

    it('fails when the same token is defined in both layers', () => {
        const duplicated = { ...semantic, color: { $type: 'color', cyan: { 800: { $value: '{color.cyan.800}' } } } }

        assert.throws(() => new TokenSetBuilder().build(primitives, duplicated), (error: Error) => error instanceof DuplicateTokenError && error.message.includes('color.cyan.800'))
    })

    it('fails when the base font family token is missing', () => {
        const noFont = { color: semantic.color }

        assert.throws(() => new TokenSetBuilder().build(primitives, noFont), (error: Error) => error instanceof MissingRequiredTokenError && error.message.includes('fontFamily.base'))
    })
})
