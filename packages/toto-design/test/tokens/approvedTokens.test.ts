import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { TokenFiles } from '../../scripts/tokens/TokenFiles.js'
import { TokenSetBuilder } from '../../scripts/tokens/TokenSetBuilder.js'
import { TokenSet } from '../../scripts/tokens/model.js'

/** The approved tokens in tokens/*.json, built the way the build builds them. */
function buildApprovedTokens(): TokenSet {

    const sources = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read()

    return new TokenSetBuilder().build(sources.primitives, sources.semantic)
}

function semanticValue(set: TokenSet, name: string): string | undefined {

    return set.semantic.find(token => token.name === name)?.value
}

describe('approved tokens (tokens/*.json)', () => {

    it('are no longer the sample set', () => {
        const sources = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read() as { primitives: { $description: string }, semantic: { $description: string } }

        assert.doesNotMatch(sources.primitives.$description, /SAMPLE/)
        assert.doesNotMatch(sources.semantic.$description, /SAMPLE/)
    })

    it('provide every semantic token that the ds-site test page uses', () => {
        const set = buildApprovedTokens()

        for (const name of ['color.text.default', 'color.text.muted', 'color.border.subtle', 'color.surface.card', 'fontSize.lg', 'spacing.4']) {
            assert.ok(semanticValue(set, name), `missing ${name}`)
        }
    })

    it('provide the tokens of Icon and Button', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.icon-s'), '16px')
        assert.equal(semanticValue(set, 'size.icon-m'), '24px')
        assert.equal(semanticValue(set, 'size.border-thick'), '2px')
        assert.equal(semanticValue(set, 'size.border-thin'), '1px')
        assert.equal(semanticValue(set, 'color.text.subtle'), '#0891b2')
        assert.equal(semanticValue(set, 'color.border.focus'), '#ffffff')
    })

    it('keep the tome type scale, with 12px as the base size', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'fontSize.base'), '12px')
    })

    it('give the three text levels as opacity roles on black', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'color.text.default'), '#000000')
        assert.equal(semanticValue(set, 'color.text.secondary'), 'rgb(0 0 0 / 0.7)')
        assert.equal(semanticValue(set, 'color.text.muted'), 'rgba(0, 0, 0, 0.5)')
    })

    it('carry the tome header and footer heights', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.header-height'), '56px')
        assert.equal(semanticValue(set, 'size.footer-height'), '82px')
    })

    it('use Comfortaa as the base font', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'fontFamily.base'), 'Comfortaa, sans-serif')
    })
})

describe('approved layout tokens (F04)', () => {

    it('provide the xl and 2xl breakpoints', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'breakpoint.xl'), '1280px')
        assert.equal(semanticValue(set, 'breakpoint.2xl'), '1536px')
    })

    it('provide the content widths of tome: 80vw at xl and 60vw at 2xl', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'contentWidth.xl'), '80vw')
        assert.equal(semanticValue(set, 'contentWidth.2xl'), '60vw')
    })

    it('provide the sidebar width and the bottom fade height', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.sidebar-width'), '240px')
        assert.ok(semanticValue(set, 'size.bottom-fade-height'))
    })
})

describe('approved motion tokens (F08)', () => {

    it('provide the durations that components use', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'motion.fast'), '100ms')
        assert.equal(semanticValue(set, 'motion.medium'), '300ms')
        assert.equal(semanticValue(set, 'motion.spin'), '1s')
        assert.equal(semanticValue(set, 'motion.pulse'), '800ms')
        assert.equal(semanticValue(set, 'motion.shimmer'), '1.5s')
        assert.equal(semanticValue(set, 'motion.loader'), '3s')
    })
})

describe('approved overlay tokens (F09)', () => {

    it('provide a backdrop that dims the page behind an overlay', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'color.surface.backdrop'), 'rgba(0, 0, 0, 0.5)')
    })
})
