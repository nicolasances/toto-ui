import assert from 'node:assert/strict'
import { ExportReader } from '../../scripts/manifests/ExportReader.js'

describe('ExportReader', () => {

    it('lists the names of the value exports', () => {
        const source = "export { AppShell } from './components/AppShell'\nexport { Stack, Row } from './components/Stack'\n"

        assert.deepEqual(new ExportReader().read(source), ['AppShell', 'Stack', 'Row'])
    })

    it('ignores type exports', () => {
        const source = "export { Stack } from './Stack'\nexport type { StackProps } from './Stack'\nexport { type RowProps, Row } from './Row'\n"

        assert.deepEqual(new ExportReader().read(source), ['Stack', 'Row'])
    })

    it('uses the exported name of a renamed export', () => {
        assert.deepEqual(new ExportReader().read("export { Inner as Outer } from './x'"), ['Outer'])
    })

    it('lists nothing for an empty index', () => {
        assert.deepEqual(new ExportReader().read('export {}'), [])
    })
})
