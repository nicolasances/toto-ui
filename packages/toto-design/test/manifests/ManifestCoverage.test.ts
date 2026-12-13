import assert from 'node:assert/strict'
import { ManifestCoverageError, MissingExampleError } from '../../scripts/manifests/errors.js'
import { ManifestCoverage } from '../../scripts/manifests/ManifestCoverage.js'
import { ComponentManifest } from '../../scripts/manifests/model.js'

function manifestOf(name: string, exampleFiles: string[] = [`${name}Basic.tsx`]): ComponentManifest {

    return { name, family: 'Layout', purpose: 'p', whenToUse: ['w'], whenNotToUse: [], props: [], variants: [], dos: ['d'], donts: ['d'], examples: exampleFiles.map(file => ({ title: 'Basic', file })) }
}

describe('ManifestCoverage', () => {

    it('accepts exports that all have a manifest', () => {
        assert.doesNotThrow(() => new ManifestCoverage().checkExports(['Stack', 'Row'], [manifestOf('Stack'), manifestOf('Row')]))
    })

    it('fails naming the export that has no manifest', () => {
        assert.throws(() => new ManifestCoverage().checkExports(['Stack', 'Row'], [manifestOf('Stack')]), (error: Error) => error instanceof ManifestCoverageError && error.message.includes('Row'))
    })

    it('fails naming the manifest that has no exported component', () => {
        assert.throws(() => new ManifestCoverage().checkExports(['Stack'], [manifestOf('Stack'), manifestOf('Ghost')]), (error: Error) => error instanceof ManifestCoverageError && error.message.includes('Ghost'))
    })

    it('accepts manifests whose examples exist', () => {
        assert.doesNotThrow(() => new ManifestCoverage().checkExamples([manifestOf('Stack')], ['StackBasic.tsx']))
    })

    it('fails naming the example file that does not exist', () => {
        assert.throws(() => new ManifestCoverage().checkExamples([manifestOf('Stack')], []), (error: Error) => error instanceof MissingExampleError && error.message.includes('StackBasic.tsx'))
    })
})
