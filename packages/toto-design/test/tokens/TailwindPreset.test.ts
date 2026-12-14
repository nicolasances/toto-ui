import assert from 'node:assert/strict'
import { TailwindPreset } from '../../scripts/tokens/TailwindPreset.js'
import { Token, TokenSet, TokenType } from '../../scripts/tokens/model.js'

/** Builds a semantic token from its dotted name. */
function semantic(name: string, type: TokenType, value: string): Token {

    return { path: name.split('.'), name, type, layer: 'semantic', value }
}

const set: TokenSet = {
    primitives: [{ path: ['color', 'cyan', '800'], name: 'color.cyan.800', type: 'color', layer: 'primitive', value: '#006064' }],
    semantic: [
        semantic('color.text.muted', 'color', 'rgba(0, 0, 0, 0.5)'),
        semantic('color.surface.card', 'color', '#ffffff'),
        semantic('color.action.primary', 'color', '#006064'),
        semantic('color.border.subtle', 'color', '#eeeeee'),
        semantic('fontSize.base', 'dimension', '12px'),
        semantic('spacing.2', 'dimension', '8px'),
        semantic('radius.md', 'dimension', '6px'),
        semantic('shadow.card', 'shadow', '0 1px 2px black'),
        semantic('fontFamily.base', 'fontFamily', 'Comfortaa, sans-serif'),
        semantic('zIndex.header', 'number', '50'),
        semantic('breakpoint.md', 'dimension', '768px'),
    ],
}

describe('TailwindPreset', () => {

    const theme = new TailwindPreset().build(set).theme

    it('maps text colors to textColor only, without the group in the key', () => {
        assert.deepEqual(theme.textColor, { muted: 'var(--tds-color-text-muted)' })
    })

    it('maps surface and action colors to backgroundColor, keeping the group in the key', () => {
        assert.deepEqual(theme.backgroundColor, { 'surface-card': 'var(--tds-color-surface-card)', 'action-primary': 'var(--tds-color-action-primary)' })
    })

    it('maps border colors to borderColor only', () => {
        assert.deepEqual(theme.borderColor, { subtle: 'var(--tds-color-border-subtle)' })
    })

    it('maps the scales to their Tailwind theme keys with var() values', () => {
        assert.deepEqual(theme.fontSize, { base: 'var(--tds-font-size-base)' })
        assert.deepEqual(theme.spacing, { 2: 'var(--tds-spacing-2)' })
        assert.deepEqual(theme.borderRadius, { md: 'var(--tds-radius-md)' })
        assert.deepEqual(theme.boxShadow, { card: 'var(--tds-shadow-card)' })
        assert.deepEqual(theme.fontFamily, { base: 'var(--tds-font-family-base)' })
        assert.deepEqual(theme.zIndex, { header: 'var(--tds-z-index-header)' })
    })

    it('writes breakpoints as literal values because media queries cannot use var()', () => {
        assert.deepEqual(theme.screens, { md: '768px' })
    })

    it('replaces the defaults instead of extending them', () => {
        const preset = new TailwindPreset().build(set)

        assert.equal('extend' in preset.theme, false)
        assert.deepEqual(preset.theme.colors, {})
    })

    it('replaces the default scales even when no token exists for them', () => {
        const empty = new TailwindPreset().build({ primitives: [], semantic: [] }).theme

        assert.deepEqual(empty.fontSize, {})
        assert.deepEqual(empty.boxShadow, {})
        assert.deepEqual(empty.screens, {})
    })

    it('does not expose primitives', () => {
        assert.doesNotMatch(JSON.stringify(new TailwindPreset().build(set)), /cyan/)
    })

    it('serializes the preset as a CommonJS module', () => {
        assert.match(new TailwindPreset().toSource(set), /^module\.exports = \{/m)
    })

    describe('className', () => {

        const className = (name: string) => new TailwindPreset().className(semantic(name, 'color', 'x'))

        it('names the utility of each color group', () => {
            assert.equal(className('color.text.muted'), 'text-muted')
            assert.equal(className('color.border.subtle'), 'border-subtle')
            assert.equal(className('color.surface.card'), 'bg-surface-card')
            assert.equal(className('color.action.primary'), 'bg-action-primary')
        })

        it('names the utility of each scale', () => {
            assert.equal(className('fontSize.base'), 'text-base')
            assert.equal(className('fontWeight.bold'), 'font-bold')
            assert.equal(className('lineHeight.tight'), 'leading-tight')
            assert.equal(className('spacing.2'), 'p-2')
            assert.equal(className('radius.md'), 'rounded-md')
            assert.equal(className('shadow.md'), 'shadow-md')
            assert.equal(className('fontFamily.base'), 'font-base')
            assert.equal(className('zIndex.modal'), 'z-modal')
            assert.equal(className('motion.fast'), 'duration-fast')
            assert.equal(className('breakpoint.md'), 'md:')
        })

        it('has no class for tokens that are only CSS variables', () => {
            assert.equal(className('color.status.error'), undefined)
            assert.equal(className('size.header-height'), undefined)
        })

        it('uses the same key as the preset', () => {
            assert.equal(className('spacing.0-5'), 'p-0-5')
        })
    })
})
