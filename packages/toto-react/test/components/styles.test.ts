import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'mocha'

const source = join(__dirname, '..', '..', 'src')
const cssFiles = (readdirSync(source, { recursive: true }) as string[]).filter(file => file.endsWith('.css'))

describe('component CSS', () => {

    it('finds the stylesheets next to the components', () => {
        assert.ok(cssFiles.length >= 6)
    })

    for (const file of cssFiles) {

        const css = readFileSync(join(source, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

        it(`${file} has no raw colors`, () => assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/))
        it(`${file} has no raw pixel sizes`, () => assert.doesNotMatch(css, /\b\d+(\.\d+)?px\b/))
        it(`${file} has no raw durations`, () => assert.doesNotMatch(css, /\b\d+(\.\d+)?m?s\b/))
        it(`${file} only has .ttr- classes of its own`, () => {
            const classes = [...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(match => match[1]).filter(name => !name.startsWith('tds-'))

            assert.ok(classes.every(name => name.startsWith('ttr-')), `foreign classes: ${classes.filter(name => !name.startsWith('ttr-'))}`)
        })
    }
})
