import assert from 'node:assert/strict'
import { AgentsMdGenerator } from '../../scripts/agents/AgentsMdGenerator.js'
import { ComponentManifest } from '../../scripts/manifests/model.js'

function manifestOf(name: string, purpose: string): ComponentManifest {

    return { name, family: 'Layout', purpose, whenToUse: ['w'], whenNotToUse: [], props: [], variants: [], dos: ['d'], donts: ['d'], examples: [{ title: 'Basic', file: `${name}Basic.tsx` }] }
}

describe('AgentsMdGenerator', () => {

    it('states the fixed rules', () => {
        const text = new AgentsMdGenerator().generate([manifestOf('Stack', 'Vertical layout.')])

        assert.match(text, /semantic tokens/i)
        assert.match(text, /existing component/i)
        assert.match(text, /AppShell/)
        assert.match(text, /viewport-fit=cover/)
        assert.match(text, /manifests\//)
        assert.match(text, /tokens\//)
    })

    it('indexes each component with its purpose and manifest path', () => {
        const text = new AgentsMdGenerator().generate([manifestOf('Stack', 'Vertical layout.'), manifestOf('Row', 'Horizontal layout.')])

        assert.match(text, /\*\*Stack\*\* - Vertical layout\. \(`manifests\/Stack\.json`\)/)
        assert.match(text, /\*\*Row\*\* - Horizontal layout\. \(`manifests\/Row\.json`\)/)
    })

    it('lists components in name order, so the output does not depend on file order', () => {
        const text = new AgentsMdGenerator().generate([manifestOf('Stack', 's'), manifestOf('Row', 'r')])

        assert.ok(text.indexOf('**Row**') < text.indexOf('**Stack**'))
    })

    it('lists how to migrate from older components, per component', () => {
        const button = { ...manifestOf('Button', 'The button.'), migration: [{ from: '`RoundButton type="filled"`', to: '`Button variant="filled"`' }] }

        const text = new AgentsMdGenerator().generate([manifestOf('Stack', 's'), button])

        assert.match(text, /## Migrating from older components/)
        assert.match(text, /### Button\n\n\| Before \| After \|\n\|[-|\s]+\|\n\| `RoundButton type="filled"` \| `Button variant="filled"` \|/)
        assert.doesNotMatch(text, /### Stack/)
    })

    it('escapes pipes in migration entries, so a union type does not break the table', () => {
        const button = { ...manifestOf('Button', 'The button.'), migration: [{ from: "`size: 'xs' | 's'`", to: "`size='s'`" }] }

        assert.match(new AgentsMdGenerator().generate([button]), /\| `size: 'xs' \\\| 's'` \| `size='s'` \|/)
    })

    it('has no migration section when no component has a migration table', () => {
        assert.doesNotMatch(new AgentsMdGenerator().generate([manifestOf('Stack', 's')]), /Migrating/)
    })

    it('says it is generated and must not be edited', () => {
        assert.match(new AgentsMdGenerator().generate([]), /generated/i)
    })
})
