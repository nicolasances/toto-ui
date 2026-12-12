import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { TailwindUnavailableError } from '../../src/model/errors.js'
import { TailwindEngine } from '../../src/tailwind/TailwindEngine.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/tailwind-app')

/** Makes a folder with a fake `tailwindcss` package of the given version, or none. */
function appWithTailwind(version: string | undefined): string {

    const root = mkdtempSync(join(tmpdir(), 'toto-audit-tailwind-'))

    if (version) {
        mkdirSync(join(root, 'node_modules/tailwindcss'), { recursive: true })
        writeFileSync(join(root, 'node_modules/tailwindcss/package.json'), JSON.stringify({ name: 'tailwindcss', version }))
    }

    return root
}

describe('TailwindEngine', () => {

    it('opens the Tailwind 3 installed in the app and reports its version', () => {
        const engine = TailwindEngine.open(FIXTURE)

        assert.match(engine.version, /^3\./)
    })

    it('generates css with the scale of the app config, not the default one', async () => {
        const css = await TailwindEngine.open(FIXTURE).generate('text-base')

        assert.match(css, /font-size:\s*12px/)
    })

    it('generates css only for the classes it is given', async () => {
        const css = await TailwindEngine.open(FIXTURE).generate('bg-cyan-800 text-[11px]')

        assert.match(css, /\.bg-cyan-800/)
        assert.match(css, /font-size:\s*11px/)
        assert.doesNotMatch(css, /\.bg-lime-200/)
    })

    it('lists the content entries of the config that point into node_modules', () => {
        assert.deepEqual(TailwindEngine.open(FIXTURE).dependencyContentGlobs(), ['./node_modules/fake-ui/dist/**/*.js'])
    })

    it('refuses Tailwind 4 with a clear message', () => {
        const root = appWithTailwind('4.0.0')

        assert.throws(() => TailwindEngine.open(root), (error: unknown) => error instanceof TailwindUnavailableError && error.status === 'unsupported' && /Tailwind 4 not supported/.test(error.message))
        rmSync(root, { recursive: true, force: true })
    })

    it('reports an app without Tailwind', () => {
        const root = appWithTailwind(undefined)

        assert.throws(() => TailwindEngine.open(root), (error: unknown) => error instanceof TailwindUnavailableError && error.status === 'not-installed')
        rmSync(root, { recursive: true, force: true })
    })

    it('reports a config that cannot be loaded instead of crashing', () => {
        const root = appWithTailwind('3.4.0')
        writeFileSync(join(root, 'node_modules/tailwindcss/loadConfig.js'), 'module.exports = path => require(path)')
        writeFileSync(join(root, 'tailwind.config.js'), 'throw new Error("broken config")')

        assert.throws(() => TailwindEngine.open(root), (error: unknown) => error instanceof TailwindUnavailableError && error.status === 'failed' && /broken config/.test(error.message))
        rmSync(root, { recursive: true, force: true })
    })
})
