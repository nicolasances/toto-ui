import assert from 'node:assert/strict'
import { CssVariableResolver } from '../../src/tailwind/CssVariableResolver.js'
import { GeneratedCssReader } from '../../src/tailwind/GeneratedCssReader.js'

const NO_VARIABLES = new CssVariableResolver([])

describe('GeneratedCssReader', () => {

    it('resolves the opacity variable Tailwind adds to a color and writes the color as hex', () => {
        const css = '.bg-cyan-800 { --tw-bg-opacity: 1; background-color: rgb(21 94 117 / var(--tw-bg-opacity)) }'

        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.equal(resolved.name, 'bg-cyan-800')
        assert.deepEqual(resolved.values, [{ kind: 'color', value: '#155e75' }])
    })

    it('keeps a color with an opacity modifier as a color with alpha', () => {
        const css = '.text-black\\/50 { color: rgb(0 0 0 / 0.5) }'

        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.equal(resolved.name, 'text-black/50')
        assert.deepEqual(resolved.values, [{ kind: 'color', value: 'rgb(0 0 0 / 0.5)' }])
    })

    it('reads an arbitrary value as written', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.text-\\[11px\\] { font-size: 11px }')

        assert.equal(resolved.name, 'text-[11px]')
        assert.deepEqual(resolved.values, [{ kind: 'fontSize', value: '11px' }])
    })

    it('records the variant of a class inside a media query', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('@media (min-width: 768px) { .md\\:p-4 { padding: 1rem } }')

        assert.equal(resolved.name, 'md:p-4')
        assert.equal(resolved.variant, 'md')
        assert.deepEqual(resolved.values, [{ kind: 'spacing', value: '1rem' }])
    })

    it('records stacked variants, and no variant for a plain class', () => {
        const css = '.dark\\:md\\:hover\\:p-4:hover { padding: 1rem } .p-2 { padding: 0.5rem }'

        const resolved = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.deepEqual(resolved.map(entry => [entry.name, entry.variant]), [['dark:md:hover:p-4', 'dark:md:hover'], ['p-2', '']])
    })

    it('does not take the colon of an arbitrary value for a variant', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.bg-\\[url\\(a\\:b\\)\\] { background-color: red }')

        assert.equal(resolved.variant, '')
    })

    it('unescapes a class that starts with a digit', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.\\32xl\\:p-4 { padding: 1rem }')

        assert.equal(resolved.name, '2xl:p-4')
    })

    it('names a group variant after the class it generates, not after the group', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.group:hover .group-hover\\:bg-white { background-color: #fff }')

        assert.equal(resolved.name, 'group-hover:bg-white')
    })

    it('resolves a color that goes through a css variable declared in the app', () => {
        const variables = new CssVariableResolver([{ name: '--primary', value: '0 0% 9%', selector: ':root', file: 'app/globals.css', line: 2 }])

        const [resolved] = new GeneratedCssReader(variables).read('.hover\\:bg-primary:hover { background-color: hsl(var(--primary)) }')

        assert.equal(resolved.variant, 'hover')
        assert.deepEqual(resolved.values, [{ kind: 'color', value: 'hsl(0 0% 9%)' }])
    })

    it('keeps a css variable reference it cannot resolve', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.bg-primary { background-color: hsl(var(--primary)) }')

        assert.deepEqual(resolved.values, [{ kind: 'color', value: 'hsl(var(--primary))' }])
    })

    it('gives a value once per class even when several declarations hold it', () => {
        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read('.px-4 { padding-left: 1rem; padding-right: 1rem }')

        assert.deepEqual(resolved.values, [{ kind: 'spacing', value: '1rem' }])
    })

    it('keeps only the real shadow of a shadow class, not the inert Tailwind defaults', () => {
        const css = '.shadow { --tw-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1); box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow) }'

        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.deepEqual(resolved.values, [{ kind: 'shadow', value: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }])
    })

    it('gives no value for the internal arithmetic of space utilities', () => {
        const css = '.space-x-2 > :not([hidden]) ~ :not([hidden]) { --tw-space-x-reverse: 0; margin-right: calc(0.5rem * var(--tw-space-x-reverse)); margin-left: calc(0.5rem * calc(1 - var(--tw-space-x-reverse))) }'

        const [resolved] = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.equal(resolved.name, 'space-x-2')
        assert.deepEqual(resolved.values, [])
    })
})

describe('CssVariableResolver', () => {

    it('prefers the declaration in :root over other selectors', () => {
        const resolver = new CssVariableResolver([
            { name: '--bg', value: 'black', selector: '.dark', file: 'a.css', line: 1 },
            { name: '--bg', value: 'white', selector: ':root', file: 'a.css', line: 5 },
        ])

        assert.equal(resolver.resolve('var(--bg)'), 'white')
    })

    it('resolves a variable that refers to another variable', () => {
        const resolver = new CssVariableResolver([
            { name: '--a', value: 'var(--b)', selector: ':root', file: 'a.css', line: 1 },
            { name: '--b', value: '8px', selector: ':root', file: 'a.css', line: 2 },
        ])

        assert.equal(resolver.resolve('var(--a)'), '8px')
    })

    it('uses the fallback when the variable is not declared', () => {
        assert.equal(new CssVariableResolver([]).resolve('var(--missing, 0 0 #0000)'), '0 0 #0000')
    })

    it('does not loop on variables that refer to each other', () => {
        const resolver = new CssVariableResolver([
            { name: '--a', value: 'var(--b)', selector: ':root', file: 'a.css', line: 1 },
            { name: '--b', value: 'var(--a)', selector: ':root', file: 'a.css', line: 2 },
        ])

        assert.match(resolver.resolve('var(--a)'), /var\(--/)
    })

    it('prefers a local declaration over the app declarations', () => {
        const resolver = new CssVariableResolver([{ name: '--x', value: '1', selector: ':root', file: 'a.css', line: 1 }])

        assert.equal(resolver.resolve('var(--x)', new Map([['--x', '2']])), '2')
    })
})

describe('GeneratedCssReader variables', () => {

    it('lists the custom properties a class uses with their property, and leaves Tailwind internal ones out', () => {
        const css = '.text-foreground { --tw-text-opacity: 1; color: var(--foreground) }\n.bg-primary { background-color: hsl(var(--primary) / var(--tw-bg-opacity)) }'

        const [foreground, primary] = new GeneratedCssReader(NO_VARIABLES).read(css)

        assert.deepEqual(foreground.variables, [{ name: '--foreground', property: 'color', direct: true }])
        assert.deepEqual(primary.variables, [{ name: '--primary', property: 'background-color', direct: false }])
    })
})