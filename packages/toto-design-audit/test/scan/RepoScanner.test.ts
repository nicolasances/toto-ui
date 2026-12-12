import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { RepoScanner } from '../../src/scan/RepoScanner.js'
import { ScanPathError } from '../../src/model/errors.js'

/** Creates a repo in a temporary folder holding the given files, and returns its path. */
function createRepo(files: Record<string, string>): string {

    const root = mkdtempSync(join(tmpdir(), 'toto-audit-scan-'))

    for (const [path, content] of Object.entries(files)) {
        mkdirSync(dirname(join(root, path)), { recursive: true })
        writeFileSync(join(root, path), content)
    }

    return root
}

describe('RepoScanner', () => {

    let root: string

    afterEach(() => rmSync(root, { recursive: true, force: true }))

    it('lists css and tsx/jsx files, sorted, with relative paths', async () => {
        root = createRepo({ 'b/page.tsx': '', 'a/global.css': '', 'a/x.jsx': '', 'a/readme.md': '', 'a/code.ts': '' })

        const files = await new RepoScanner().scan(root)

        assert.deepEqual(files, { css: ['a/global.css'], components: ['a/x.jsx', 'b/page.tsx'] })
    })

    it('skips node_modules, build output, tests and coverage', async () => {
        root = createRepo({
            'node_modules/lib/a.css': '', '.next/b.css': '', 'dist/c.css': '', 'build/d.css': '', 'coverage/e.css': '',
            'src/__tests__/f.tsx': '', 'src/g.test.tsx': '', 'src/h.spec.jsx': '', 'test/i.css': '', 'tests/j.css': '',
            'src/keep.css': '',
        })

        const files = await new RepoScanner().scan(root)

        assert.deepEqual(files, { css: ['src/keep.css'], components: [] })
    })

    it('skips docs folders at any depth', async () => {
        root = createRepo({ 'docs/ui-design/kit.jsx': '', 'docs/a.css': '', 'apps/x/docs/page.tsx': '', 'apps/x/docs/b.css': '', 'apps/x/src/keep.tsx': '' })

        const files = await new RepoScanner().scan(root)

        assert.deepEqual(files, { css: [], components: ['apps/x/src/keep.tsx'] })
    })

    it('skips files matched by the root .gitignore', async () => {
        root = createRepo({ '.gitignore': 'generated/\n*.gen.css\n', 'generated/a.css': '', 'src/b.gen.css': '', 'src/c.css': '' })

        const files = await new RepoScanner().scan(root)

        assert.deepEqual(files.css, ['src/c.css'])
    })

    it('throws a ScanPathError when the path is not a directory', async () => {
        root = createRepo({ 'a.css': '' })

        await assert.rejects(new RepoScanner().scan(join(root, 'a.css')), ScanPathError)
        await assert.rejects(new RepoScanner().scan(join(root, 'missing')), ScanPathError)
    })
})
