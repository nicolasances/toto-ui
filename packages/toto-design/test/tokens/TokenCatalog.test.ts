import assert from 'node:assert/strict'
import { TokenCatalog } from '../../scripts/tokens/TokenCatalog.js'
import { Token, TokenSet } from '../../scripts/tokens/model.js'

const set: TokenSet = {
    primitives: [
        { path: ['color', 'cyan', '800'], name: 'color.cyan.800', type: 'color', layer: 'primitive', value: '#155e75' },
        { path: ['spacing', '8px'], name: 'spacing.8px', type: 'dimension', layer: 'primitive', value: '0.5rem' },
    ],
    semantic: [
        { path: ['color', 'action', 'primary'], name: 'color.action.primary', type: 'color', layer: 'semantic', value: '#155e75', reference: 'color.cyan.800' },
        { path: ['spacing', '2'], name: 'spacing.2', type: 'dimension', layer: 'semantic', value: '0.5rem', reference: 'spacing.8px' },
        { path: ['color', 'status', 'error'], name: 'color.status.error', type: 'color', layer: 'semantic', value: '#dc2626', reference: 'color.red.600' },
    ] as Token[],
}

describe('TokenCatalog', () => {

    const catalog = new TokenCatalog().build(set)

    it('lists the semantic tokens with their CSS variable, Tailwind class and primitive', () => {
        assert.deepEqual(catalog.semantic[0], {
            name: 'color.action.primary', group: 'color.action', type: 'color', value: '#155e75',
            reference: 'color.cyan.800', cssVar: '--tds-color-action-primary', tailwindClass: 'bg-action-primary',
        })
    })

    it('groups colors by use and the other tokens by their first path segment', () => {
        assert.deepEqual(catalog.semantic.map(entry => entry.group), ['color.action', 'spacing', 'color.status'])
    })

    it('leaves the Tailwind class out for tokens that are only CSS variables', () => {
        assert.equal(catalog.semantic[2].tailwindClass, undefined)
        assert.equal(catalog.semantic[2].cssVar, '--tds-color-status-error')
    })

    it('lists the primitives without CSS variable or Tailwind class, because apps cannot use them', () => {
        assert.deepEqual(catalog.primitives[0], { name: 'color.cyan.800', group: 'color.cyan', type: 'color', value: '#155e75' })
        assert.equal(catalog.primitives.length, 2)
    })
})
