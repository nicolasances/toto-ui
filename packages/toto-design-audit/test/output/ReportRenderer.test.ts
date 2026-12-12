import assert from 'node:assert/strict'
import { InventoryBuilder } from '../../src/inventory/InventoryBuilder.js'
import { Collection } from '../../src/model/Collection.js'
import { ReportRenderer } from '../../src/output/ReportRenderer.js'

describe('ReportRenderer', () => {

    it('renders one sorted table per value kind with counts', () => {
        const collection = new Collection()
        collection.observations.push({ kind: 'color', value: '#fff', source: 'css', file: 'a.css', line: 1 })
        collection.observations.push({ kind: 'color', value: '#000', source: 'css', file: 'a.css', line: 2 })
        collection.observations.push({ kind: 'color', value: '#000', source: 'css', file: 'a.css', line: 3 })

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))

        assert.match(report, /## Color \(2\)/)
        assert.ok(report.indexOf('`#000`') < report.indexOf('`#fff`'))
        assert.match(report, /\| `#000` \| 2 \| css \|/)
    })

    it('says when a kind has no values', () => {
        const report = new ReportRenderer().render(new InventoryBuilder().build(new Collection()))

        assert.match(report, /## Font size \(0\)\n\nNone found\./)
    })

    it('lists unresolved items with their location', () => {
        const collection = new Collection()
        collection.unresolved.push({ file: 'a.tsx', line: 7, reason: 'Value built at runtime', snippet: 'color: theme.primary' })

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))

        assert.match(report, /## Unresolved \(1\)/)
        assert.match(report, /`a\.tsx:7` — Value built at runtime: `color: theme\.primary`/)
    })

    it('lists css variables and raw class names', () => {
        const collection = new Collection()
        collection.cssVariables.push({ name: '--background', value: '#00acc1', selector: ':root', file: 'app/globals.css', line: 2 })
        collection.classUsages.push({ name: 'px-4', origin: 'className', file: 'a.tsx', line: 1 })

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))

        assert.match(report, /\| `--background` \| `#00acc1` \| `:root` \| `app\/globals\.css:2` \|/)
        assert.match(report, /\| `px-4` \| 1 \|/)
    })
})
