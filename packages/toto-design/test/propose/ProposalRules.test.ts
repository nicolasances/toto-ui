import assert from 'node:assert/strict'
import { ProposalRules } from '../../scripts/propose/ProposalRules.js'

const FULL_RAMP = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'].map(step => `| \`color.cyan.${step}\` | x |`).join('\n')

describe('ProposalRules', () => {

    it('accepts a proposal with full ramps, black and white alpha only, role names and onSurfaces', () => {
        const proposal = [
            FULL_RAMP,
            '| `color.black-a10` | x |',
            '| `color.white-a40` | x |',
            '| `color.text.primary` | `color.black` | on `surface.page`, `surface.raised` |',
            '| `color.surface.page` | `color.brand` | x |',
            '| `color.feedback.danger.fg` | `color.red.800` | none declared yet |',
        ].join('\n')

        assert.deepEqual(new ProposalRules().violations(proposal), [])
    })

    it('reports a ramp that has gaps', () => {
        const proposal = '| `color.cyan.100` | x |\n| `color.cyan.500` | x |'

        const violations = new ProposalRules().violations(proposal)

        assert.equal(violations.length, 1)
        assert.match(violations[0].message, /color\.cyan.*missing 50, 200, 300, 400, 600, 700, 800, 900, 950/)
    })

    it('reports a colored alpha primitive', () => {
        const violations = new ProposalRules().violations('| `color.cyan-700-a20` | x |')

        assert.equal(violations.length, 1)
        assert.match(violations[0].message, /color\.cyan-700-a20.*black-aN and white-aN/)
    })

    it('reports a semantic color outside the role groups', () => {
        const violations = new ProposalRules().violations('| `color.action.primary` | `color.cyan.800` | x |\n| `color.status.error` | `color.red.600` | x |')

        assert.deepEqual(violations.map(v => v.token), ['color.action.primary', 'color.status.error'])
    })

    it('reports a text, feedback fg or focus token without onSurfaces', () => {
        const proposal = '| `color.text.primary` | `color.black` | pure black |\n| `color.border.focus` | `color.cyan.950` | ring |'

        assert.deepEqual(new ProposalRules().violations(proposal).map(v => v.token), ['color.text.primary', 'color.border.focus'])
    })
})
