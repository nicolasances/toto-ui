import assert from 'node:assert/strict'
import { Collection } from '../../src/model/Collection.js'
import { SCHEMA_VERSION, VALUE_KINDS } from '../../src/model/inventory.js'
import { InventoryBuilder } from '../../src/inventory/InventoryBuilder.js'

describe('InventoryBuilder', () => {

    it('produces an empty inventory with every value kind present', () => {
        const inventory = new InventoryBuilder().build(new Collection())

        assert.equal(inventory.schemaVersion, SCHEMA_VERSION)
        assert.deepEqual(Object.keys(inventory.values), [...VALUE_KINDS])
        assert.deepEqual(inventory.values.color, [])
    })

    it('counts a value once per location and lists every location', () => {
        const collection = new Collection()
        collection.observations.push({ kind: 'color', value: '#fff', source: 'css', file: 'b.css', line: 3 })
        collection.observations.push({ kind: 'color', value: '#fff', source: 'inline-style', file: 'a.tsx', line: 9 })

        const entry = new InventoryBuilder().build(collection).values.color[0]

        assert.equal(entry.count, 2)
        assert.deepEqual(entry.sources, ['css', 'inline-style'])
        assert.deepEqual(entry.locations, [{ file: 'a.tsx', line: 9, source: 'inline-style' }, { file: 'b.css', line: 3, source: 'css' }])
    })

    it('sorts values by count descending, then by value', () => {
        const collection = new Collection()
        for (const value of ['8px', '4px', '4px', '16px', '16px']) collection.observations.push({ kind: 'spacing', value, source: 'css', file: 'a.css', line: 1 })

        const values = new InventoryBuilder().build(collection).values.spacing.map(entry => entry.value)

        assert.deepEqual(values, ['16px', '4px', '8px'])
    })

    it('produces the same inventory whatever the order of the observations', () => {
        const first = new Collection()
        const second = new Collection()
        const observations = [
            { kind: 'color' as const, value: '#fff', source: 'css' as const, file: 'a.css', line: 1 },
            { kind: 'color' as const, value: '#000', source: 'css' as const, file: 'b.css', line: 2 },
            { kind: 'color' as const, value: '#fff', source: 'css' as const, file: 'c.css', line: 3 },
        ]
        first.observations.push(...observations)
        second.observations.push(...[...observations].reverse())

        assert.deepEqual(new InventoryBuilder().build(first), new InventoryBuilder().build(second))
    })

    it('aggregates raw class names with their origin', () => {
        const collection = new Collection()
        collection.classUsages.push({ name: 'px-4', origin: 'className', file: 'a.tsx', line: 2 })
        collection.classUsages.push({ name: 'px-4', origin: 'apply', file: 'a.css', line: 1 })
        collection.classUsages.push({ name: 'flex', origin: 'cn', file: 'a.tsx', line: 5 })

        const classNames = new InventoryBuilder().build(collection).classNames

        assert.deepEqual(classNames.map(entry => [entry.name, entry.count]), [['px-4', 2], ['flex', 1]])
        assert.deepEqual(classNames[0].locations, [{ file: 'a.css', line: 1, origin: 'apply' }, { file: 'a.tsx', line: 2, origin: 'className' }])
    })

    it('sorts css variables and unresolved items by file and line', () => {
        const collection = new Collection()
        collection.cssVariables.push({ name: '--b', value: '1', selector: ':root', file: 'b.css', line: 1 })
        collection.cssVariables.push({ name: '--a', value: '1', selector: ':root', file: 'a.css', line: 9 })
        collection.unresolved.push({ file: 'z.tsx', line: 1, reason: 'r' })
        collection.unresolved.push({ file: 'a.tsx', line: 4, reason: 'r' })

        const inventory = new InventoryBuilder().build(collection)

        assert.deepEqual(inventory.cssVariables.map(variable => variable.name), ['--a', '--b'])
        assert.deepEqual(inventory.unresolved.map(item => item.file), ['a.tsx', 'z.tsx'])
    })

    it('keeps dependency values out of the values of the app and groups them per package', () => {
        const collection = new Collection()
        collection.observations.push({ kind: 'color', value: '#fff', source: 'tailwind', file: 'a.tsx', line: 1, className: 'bg-white' })
        collection.observations.push({ kind: 'color', value: '#fff', source: 'tailwind', file: 'node_modules/zeta/i.js', line: 2, className: 'bg-white', package: 'zeta' })
        collection.observations.push({ kind: 'color', value: '#000', source: 'tailwind', file: 'node_modules/alpha/i.js', line: 3, className: 'bg-black', package: 'alpha' })

        const inventory = new InventoryBuilder().build(collection)

        assert.equal(inventory.values.color[0].count, 1)
        assert.deepEqual(inventory.dependencies.map(entry => [entry.package, entry.values.color.map(value => value.value)]), [['alpha', ['#000']], ['zeta', ['#fff']]])
    })

    it('records the class and the variant in the location of a Tailwind value, and omits them otherwise', () => {
        const collection = new Collection()
        collection.observations.push({ kind: 'spacing', value: '1rem', source: 'tailwind', file: 'a.tsx', line: 1, className: 'md:p-4', variant: 'md' })
        collection.observations.push({ kind: 'spacing', value: '1rem', source: 'css', file: 'b.css', line: 1 })

        const locations = new InventoryBuilder().build(collection).values.spacing[0].locations

        assert.deepEqual(locations, [{ file: 'a.tsx', line: 1, source: 'tailwind', className: 'md:p-4', variant: 'md' }, { file: 'b.css', line: 1, source: 'css' }])
    })
})
