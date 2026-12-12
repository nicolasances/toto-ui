import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { RepoAudit } from '../../src/audit/RepoAudit.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/basic-app')

/** Reads every file under a folder into a map of relative path to content and modification time. */
function snapshot(folder: string): Record<string, string> {

    const files: Record<string, string> = {}

    for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
        if (entry.isFile()) {
            const path = join(entry.parentPath, entry.name)
            files[path] = `${statSync(path).mtimeMs}:${readFileSync(path, 'utf8')}`
        }
    }

    return files
}

describe('RepoAudit on the basic-app fixture', () => {

    it('finds the css variables with their values and locations', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.cssVariables.filter(variable => variable.file === 'app/globals.css').map(variable => [variable.name, variable.value, variable.line]), [
            ['--background', '#00acc1', 2],
            ['--foreground', '#FFFFFF', 3],
            ['--app-header-height', '56px', 4],
            ['--primary', '0 0% 3.9%', 5],
        ])
    })

    it('counts a color written in different ways and from different sources together', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const white = inventory.values.color.find(entry => entry.value === '#ffffff')

        assert.equal(white?.count, 3)
        assert.deepEqual(white?.sources, ['css', 'css-variable', 'tailwind'])
        assert.deepEqual(white?.locations, [{ file: 'app/globals.css', line: 3, source: 'css-variable' }, { file: 'components/Button.tsx', line: 9, source: 'tailwind', className: 'text-white' }, { file: 'components/card.css', line: 2, source: 'css' }])
    })

    it('collects the other value kinds of the fixture', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.values.breakpoint.map(entry => entry.value), ['min-width: 768px'])
        assert.deepEqual(inventory.values.spacing.map(entry => entry.value), ['0.5rem', '16px', '1rem', '24px'])
        assert.deepEqual(inventory.values.shadow.map(entry => entry.value), ['0 1px 2px rgba(0, 0, 0, 0.1)'])
        assert.deepEqual(inventory.values.transitionDuration.map(entry => entry.value), ['200ms'])
    })

    it('collects inline styles and raw class names from the tsx files', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.values.fontSize.map(entry => [entry.value, entry.sources, entry.locations[0].file, entry.locations[0].line]), [['13px', ['inline-style'], 'components/Button.tsx', 7]])
        assert.deepEqual(inventory.classNames.map(entry => [entry.name, entry.count]), [['flex', 2], ['gap-2', 1], ['px-4', 1], ['text-white', 1]])
    })

    it('lists files that fail to parse and runtime values as unresolved instead of dropping them', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.unresolved.map(item => [item.file, item.line]), [['components/Button.tsx', 6], ['components/Button.tsx', 7], ['components/broken.css', 4], ['components/broken.tsx', 2]])
    })

    it('gives identical output when run twice', async () => {
        const first = await new RepoAudit().run(FIXTURE)
        const second = await new RepoAudit().run(FIXTURE)

        assert.equal(JSON.stringify(first), JSON.stringify(second))
    })

    it('does not modify the scanned repo', async () => {
        const copy = mkdtempSync(join(tmpdir(), 'toto-audit-readonly-'))
        cpSync(FIXTURE, copy, { recursive: true })
        const before = snapshot(copy)

        await new RepoAudit().run(copy)

        assert.deepEqual(snapshot(copy), before)
        rmSync(copy, { recursive: true, force: true })
    })
})
