import assert from 'node:assert/strict'
import { BrokenReferenceError } from '../../scripts/tokens/errors.js'
import { ComponentStyles } from '../../scripts/styles/ComponentStyles.js'
import { TokenSet } from '../../scripts/tokens/model.js'

const tokens = { primitives: [], semantic: [{ name: 'breakpoint.lg', value: '1024px' }, { name: 'breakpoint.xl', value: '1280px' }] } as unknown as TokenSet

describe('ComponentStyles.resolveTokens', () => {

    it('replaces token() with the value of the semantic token', () => {
        const css = '@media (min-width: token(breakpoint.lg)) { .a { display: block; } }'

        assert.equal(new ComponentStyles().resolveTokens(css, tokens), '@media (min-width: 1024px) { .a { display: block; } }')
    })

    it('replaces every occurrence', () => {
        const css = '@media (min-width: token(breakpoint.lg)) {} @media (min-width: token(breakpoint.xl)) {}'

        assert.equal(new ComponentStyles().resolveTokens(css, tokens), '@media (min-width: 1024px) {} @media (min-width: 1280px) {}')
    })

    it('leaves css without token() untouched', () => {
        const css = '.a { gap: var(--tds-spacing-4); }'

        assert.equal(new ComponentStyles().resolveTokens(css, tokens), css)
    })

    it('fails naming the token when it does not exist', () => {
        assert.throws(() => new ComponentStyles().resolveTokens('@media (min-width: token(breakpoint.huge)) {}', tokens), (error: Error) => error instanceof BrokenReferenceError && error.message.includes('breakpoint.huge'))
    })
})
