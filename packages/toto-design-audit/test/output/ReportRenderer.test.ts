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

    it('says when Tailwind classes were not resolved and why', () => {
        const collection = new Collection()
        collection.tailwind = { status: 'unsupported', version: '4.1.0', message: 'Tailwind 4 not supported (found 4.1.0): only Tailwind 3 is.' }

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))

        assert.match(report, /## Tailwind\n\nNot resolved: Tailwind 4 not supported/)
    })

    it('says which Tailwind version resolved the classes', () => {
        const collection = new Collection()
        collection.tailwind = { status: 'resolved', version: '3.4.19' }

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))

        assert.match(report, /## Tailwind\n\nResolved with Tailwind 3\.4\.19\./)
    })

    it('renders the values of dependencies in their own section, per package, apart from the app values', () => {
        const collection = new Collection()
        collection.observations.push({ kind: 'color', value: '#155e75', source: 'tailwind', file: 'a.tsx', line: 1, className: 'bg-cyan-800' })
        collection.observations.push({ kind: 'color', value: '#d9f99d', source: 'tailwind', file: 'node_modules/toto-react/dist/index.js', line: 4, className: 'bg-lime-200', package: 'toto-react' })

        const report = new ReportRenderer().render(new InventoryBuilder().build(collection))
        const dependencies = report.slice(report.indexOf('## From dependencies'))

        assert.match(report, /## Color \(1\)/)
        assert.match(dependencies, /### toto-react\n/)
        assert.match(dependencies, /\| `#d9f99d` \| 1 \| tailwind \|/)
        assert.doesNotMatch(dependencies, /#155e75/)
    })

    it('says there are no dependency values when there are none', () => {
        const report = new ReportRenderer().render(new InventoryBuilder().build(new Collection()))

        assert.match(report, /## From dependencies\n\nNone\./)
    })
})
