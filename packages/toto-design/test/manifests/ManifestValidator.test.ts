import assert from 'node:assert/strict'
import { InvalidManifestError } from '../../scripts/manifests/errors.js'
import { ManifestValidator } from '../../scripts/manifests/ManifestValidator.js'

function validManifest(): Record<string, unknown> {

    return {
        name: 'Stack',
        family: 'Layout',
        purpose: 'Lays children out vertically.',
        whenToUse: ['Children go one under the other.'],
        whenNotToUse: [{ when: 'Children go side by side.', useInstead: 'Row' }],
        props: [{ name: 'gap', type: 'SpacingToken', required: false, default: "'4'", description: 'Space between children.' }],
        variants: [],
        dos: ['Use a spacing token for the gap.'],
        donts: ['Do not add margins to children.'],
        examples: [{ title: 'Basic', file: 'StackBasic.tsx' }],
    }
}

describe('ManifestValidator', () => {

    it('accepts a complete manifest', () => {
        assert.doesNotThrow(() => new ManifestValidator().validate(validManifest(), 'Stack.json'))
    })

    for (const field of ['name', 'family', 'purpose', 'whenToUse', 'whenNotToUse', 'props', 'variants', 'dos', 'donts', 'examples']) {

        it(`fails naming the file and the field when ${field} is removed`, () => {
            const manifest = validManifest()
            delete manifest[field]

            assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), (error: Error) => error instanceof InvalidManifestError && error.message.includes('Stack.json') && error.message.includes(field))
        })
    }

    it('accepts an optional migration table from older components', () => {
        const manifest = validManifest()
        manifest.migration = [{ from: '<VStack spacing={4}>', to: '<Stack gap="4">' }]

        assert.doesNotThrow(() => new ManifestValidator().validate(manifest, 'Stack.json'))
    })

    it('fails when a migration entry does not say what to use instead', () => {
        const manifest = validManifest()
        manifest.migration = [{ from: '<VStack spacing={4}>' }]

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), (error: Error) => error instanceof InvalidManifestError && error.message.includes('/migration/0') && error.message.includes('to'))
    })

    it('fails when a prop has no description', () => {
        const manifest = validManifest()
        manifest.props = [{ name: 'gap', type: 'SpacingToken', required: false }]

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), (error: Error) => error instanceof InvalidManifestError && error.message.includes('/props/0') && error.message.includes('description'))
    })

    it('fails when a whenNotToUse rule has no alternative', () => {
        const manifest = validManifest()
        manifest.whenNotToUse = [{ when: 'Children go side by side.' }]

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), InvalidManifestError)
    })

    it('fails when an example has no file', () => {
        const manifest = validManifest()
        manifest.examples = [{ title: 'Basic' }]

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), InvalidManifestError)
    })

    it('fails when a field is empty', () => {
        const manifest = validManifest()
        manifest.purpose = ''

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), InvalidManifestError)
    })

    it('fails when the manifest has a field the format does not know', () => {
        const manifest = { ...validManifest(), colour: 'red' }

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), InvalidManifestError)
    })

    it('lists every problem, not only the first', () => {
        const manifest = validManifest()
        delete manifest.purpose
        delete manifest.dos

        assert.throws(() => new ManifestValidator().validate(manifest, 'Stack.json'), (error: Error) => error.message.includes('purpose') && error.message.includes('dos'))
    })
})
