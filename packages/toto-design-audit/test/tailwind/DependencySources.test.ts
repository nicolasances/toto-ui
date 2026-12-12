import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { DependencySources } from '../../src/tailwind/DependencySources.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/tailwind-app')

describe('DependencySources', () => {

    it('groups the files matched by the globs per package', async () => {
        const packages = await new DependencySources(FIXTURE).read(['./node_modules/fake-ui/dist/**/*.js'])

        assert.deepEqual(packages.map(entry => [entry.name, entry.files]), [['fake-ui', ['node_modules/fake-ui/dist/index.js']]])
    })

    it('keeps the text of string literals only, not identifiers', async () => {
        const [fakeUi] = await new DependencySources(FIXTURE).read(['./node_modules/fake-ui/dist/**/*.js'])

        assert.match(fakeUi.classText, /bg-lime-200/)
        assert.doesNotMatch(fakeUi.classText, /Row/)
    })

    it('locates a class at the line where it is written, also in a multi-line template', async () => {
        const [fakeUi] = await new DependencySources(FIXTURE).read(['./node_modules/fake-ui/dist/**/*.js'])

        assert.deepEqual(fakeUi.locate('bg-lime-200'), [{ file: 'node_modules/fake-ui/dist/index.js', line: 3 }, { file: 'node_modules/fake-ui/dist/index.js', line: 5 }])
        assert.deepEqual(fakeUi.locate('gap-2'), [{ file: 'node_modules/fake-ui/dist/index.js', line: 4 }])
    })

    it('finds the package name of a scoped package', async () => {
        const packages = await new DependencySources(FIXTURE).read([])

        assert.deepEqual(packages, [])
        assert.equal(DependencySources.packageOf('node_modules/@toto/ui/dist/a.js'), '@toto/ui')
        assert.equal(DependencySources.packageOf('node_modules/a/node_modules/b/index.js'), 'b')
    })
})
