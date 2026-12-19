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
        assert.equal(semanticValue(set, 'color.text.subtle'), '#083344')
        assert.equal(semanticValue(set, 'color.border.focus'), '#083344')
        assert.equal(semanticValue(set, 'color.border.focus-inverse'), '#ffffff')
        assert.equal(semanticValue(set, 'color.text.disabled'), '#0891b2')
    })

    it('keep the tome type scale, with 12px as the base size', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'fontSize.base'), '12px')
    })

    it('give the three text levels as opacity roles on black', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'color.text.default'), '#000000')
        assert.equal(semanticValue(set, 'color.text.secondary'), 'rgb(0 0 0 / 0.7)')
        assert.equal(semanticValue(set, 'color.text.muted'), 'rgb(0 0 0 / 0.7)')
    })

    it('keep text, error and focus colors legible on the page background (WCAG AA)', () => {
        const set = buildApprovedTokens()
        const page = '#00acc1'
        const blend = (value: string): string => {
            const m = value.match(/rgba?\(([\d.\s,\/]+)\)/)
            if (!m) return value
            const [r, g, b, a = 1] = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number)
            const bg = [0, 2, 4].map(i => parseInt(page.slice(1 + i, 3 + i), 16))
            return '#' + [r, g, b].map((c, i) => Math.round(a * c + (1 - a) * bg[i]).toString(16).padStart(2, '0')).join('')
        }
        const lum = (hex: string): number => {
            const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const ratio = (name: string): number => {
            const value = semanticValue(set, name)
            assert.ok(value, `missing ${name}`)
            const [hi, lo] = [lum(blend(value)), lum(page)].sort((a, b) => b - a)
            return (hi + 0.05) / (lo + 0.05)
        }

        for (const name of ['color.text.default', 'color.text.secondary', 'color.text.muted', 'color.text.brand', 'color.text.subtle', 'color.text.error']) {
            assert.ok(ratio(name) >= 4.5, `${name} is ${ratio(name).toFixed(2)}:1`)
        }
        // text.disabled (cyan-600) is left out on purpose: WCAG 1.4.3 exempts inactive components from the contrast minimum.
        assert.ok(ratio('color.status.error-strong') >= 3, `color.status.error-strong is ${ratio('color.status.error-strong').toFixed(2)}:1`)
        assert.ok(ratio('color.border.focus') >= 3, `color.border.focus is ${ratio('color.border.focus').toFixed(2)}:1`)
    })

    it('keep the focus ring on the dark sidebar visible (WCAG 1.4.11)', () => {
        const set = buildApprovedTokens()
        const lum = (hex: string): number => {
            const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const [hi, lo] = [lum(semanticValue(set, 'color.border.focus-inverse')!), lum(semanticValue(set, 'color.surface.sidebar')!)].sort((a, b) => b - a)

        assert.ok((hi + 0.05) / (lo + 0.05) >= 3)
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

        assert.equal(semanticValue(set, 'size.sidebar-width'), '290px')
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
