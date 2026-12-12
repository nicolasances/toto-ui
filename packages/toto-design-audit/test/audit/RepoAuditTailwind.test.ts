import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { RepoAudit } from '../../src/audit/RepoAudit.js'
import { Inventory, ValueKind } from '../../src/model/inventory.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/tailwind-app')

/** Finds the entry of a value, failing the test when it is missing. */
function entryOf(inventory: Inventory, kind: ValueKind, value: string) {

    const entry = inventory.values[kind].find(candidate => candidate.value === value)

    assert.ok(entry, `${kind} ${value} not found in ${JSON.stringify(inventory.values[kind].map(candidate => candidate.value))}`)

    return entry
}

describe('RepoAudit with Tailwind', () => {

    it('reports that Tailwind was resolved, with its version', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.equal(inventory.tailwind.status, 'resolved')
        assert.match(inventory.tailwind.version ?? '', /^3\./)
    })

    it('resolves Tailwind when the repo is given as a relative path', async () => {
        const inventory = await new RepoAudit().run(relative(process.cwd(), FIXTURE))

        assert.equal(inventory.tailwind.status, 'resolved')
    })

    it('resolves a color class to its hex value, at every place the class is used', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const cyan = entryOf(inventory, 'color', '#155e75')

        assert.equal(cyan.count, 2)
        assert.deepEqual(cyan.sources, ['tailwind'])
        assert.deepEqual(cyan.locations.map(location => [location.file, location.line, location.className]), [['components/Card.tsx', 3, 'bg-cyan-800'], ['components/Card.tsx', 5, 'bg-cyan-800']])
    })

    it('uses the scale of the app config: text-base is 12px', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.equal(entryOf(inventory, 'fontSize', '12px').locations[0].className, 'text-base')
    })

    it('resolves an opacity modifier to a color with alpha', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.equal(entryOf(inventory, 'color', 'rgb(0 0 0 / 0.5)').locations[0].className, 'text-black/50')
    })

    it('resolves arbitrary values and marks their source', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(entryOf(inventory, 'fontSize', '11px').sources, ['tailwind-arbitrary'])
        assert.deepEqual(entryOf(inventory, 'color', '#5ddef4').sources, ['tailwind-arbitrary'])
    })

    it('resolves a css variable color through the variable declared in the app css', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const primary = entryOf(inventory, 'color', 'hsl(0 0% 9%)')

        assert.deepEqual(primary.locations.map(location => [location.className, location.variant]), [['bg-primary', undefined], ['hover:bg-primary', 'hover']])
    })

    it('records the responsive prefix with the value', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(entryOf(inventory, 'spacing', '1rem').locations.filter(location => location.className === 'md:p-4').map(location => location.variant), ['md'])
    })

    it('resolves the classes of an @apply rule', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.ok(entryOf(inventory, 'spacing', '1rem').locations.some(location => location.file === 'app/globals.css' && location.className === 'px-4'))
    })

    it('lists a class name built at runtime as unresolved, with its location', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.ok(inventory.unresolved.some(item => item.file === 'components/Card.tsx' && item.line === 6 && /runtime/.test(item.reason)))
    })

    it('keeps the values of a dependency out of the values of the app', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.equal(inventory.values.color.find(entry => entry.value === '#d9f99d'), undefined)
        assert.equal(inventory.classNames.find(entry => entry.name === 'bg-lime-200'), undefined)
    })

    it('reports the values of a dependency in their own section, per package', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const fakeUi = inventory.dependencies.find(entry => entry.package === 'fake-ui')
        const lime = fakeUi?.values.color.find(entry => entry.value === '#d9f99d')

        assert.equal(lime?.count, 2)
        assert.deepEqual(lime?.locations.map(location => [location.file, location.line, location.source]), [['node_modules/fake-ui/dist/index.js', 3, 'tailwind'], ['node_modules/fake-ui/dist/index.js', 5, 'tailwind']])
    })

    it('does not touch the dependency values when the same class is also used by the app', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const cyan = inventory.values.color.find(entry => entry.value === '#155e75')

        assert.equal(inventory.dependencies.find(entry => entry.package === 'fake-ui')?.values.color.find(entry => entry.value === '#155e75'), undefined)
        assert.equal(cyan?.count, 2)
    })

    describe('when Tailwind cannot be used', () => {

        let root: string

        beforeEach(() => {
            root = mkdtempSync(join(tmpdir(), 'toto-audit-no-tailwind-'))
            mkdirSync(join(root, 'components'))
            writeFileSync(join(root, 'components/A.tsx'), 'export const A = () => <div className="bg-cyan-800" style={{ color: "#fff" }} />\n')
        })

        afterEach(() => rmSync(root, { recursive: true, force: true }))

        it('stops Tailwind resolution on Tailwind 4 with a clear message and completes the rest of the scan', async () => {
            mkdirSync(join(root, 'node_modules/tailwindcss'), { recursive: true })
            writeFileSync(join(root, 'node_modules/tailwindcss/package.json'), JSON.stringify({ name: 'tailwindcss', version: '4.1.0' }))

            const inventory = await new RepoAudit().run(root)

            assert.equal(inventory.tailwind.status, 'unsupported')
            assert.match(inventory.tailwind.message ?? '', /Tailwind 4 not supported/)
            assert.deepEqual(inventory.values.color.map(entry => entry.value), ['#fff'])
            assert.deepEqual(inventory.classNames.map(entry => entry.name), ['bg-cyan-800'])
        })

        it('runs the rest of the scan when the app has no Tailwind', async () => {
            const inventory = await new RepoAudit().run(root)

            assert.equal(inventory.tailwind.status, 'not-installed')
            assert.match(inventory.tailwind.message ?? '', /not installed/)
            assert.deepEqual(inventory.values.color.map(entry => entry.value), ['#fff'])
        })
    })
})
