import assert from 'node:assert/strict'
import { cssVarName } from '../../scripts/tokens/naming.js'

describe('cssVarName', () => {

    it('prefixes the token path with --tds-', () => {
        assert.equal(cssVarName(['color', 'text', 'muted']), '--tds-color-text-muted')
    })

    it('converts camelCase path segments to kebab-case', () => {
        assert.equal(cssVarName(['fontSize', 'base']), '--tds-font-size-base')
        assert.equal(cssVarName(['size', 'headerHeight']), '--tds-size-header-height')
    })
})
