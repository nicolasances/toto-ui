import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Bundles the CSS that sits next to the components (every .css file under src/) into dist/styles.css, in path order.
 *
 * It runs after tsup, which cleans dist/ first.
 */
function main(): void {

    const root = fileURLToPath(new URL('..', import.meta.url))
    const source = join(root, 'src')
    const output = join(root, 'dist', 'styles.css')

    const files = (readdirSync(source, { recursive: true }) as string[]).filter(file => file.endsWith('.css')).sort()
    const css = files.map(file => readFileSync(join(source, file), 'utf8')).join('\n')

    mkdirSync(dirname(output), { recursive: true })
    writeFileSync(output, css)
}

main()
