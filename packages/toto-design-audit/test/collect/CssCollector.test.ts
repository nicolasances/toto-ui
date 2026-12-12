import assert from 'node:assert/strict'
import { CssCollector } from '../../src/collect/CssCollector.js'
import { SourceParseError } from '../../src/model/errors.js'

const collector = new CssCollector()

describe('CssCollector', () => {

    it('collects declared values with their file and line', () => {
        const css = '.a {\n  color: #FFF;\n  padding: 4px 8px;\n}\n'

        const collection = collector.collect('src/a.css', css)

        assert.deepEqual(collection.observations, [
            { kind: 'color', value: '#fff', source: 'css', file: 'src/a.css', line: 2 },
            { kind: 'spacing', value: '4px', source: 'css', file: 'src/a.css', line: 3 },
            { kind: 'spacing', value: '8px', source: 'css', file: 'src/a.css', line: 3 },
        ])
    })

    it('collects custom property declarations with value, selector and line', () => {
        const css = ':root {\n  --background: #00acc1;\n  --app-header-height: 56px;\n}\n'

        const collection = collector.collect('app/globals.css', css)

        assert.deepEqual(collection.cssVariables, [
            { name: '--background', value: '#00acc1', selector: ':root', file: 'app/globals.css', line: 2 },
            { name: '--app-header-height', value: '56px', selector: ':root', file: 'app/globals.css', line: 3 },
        ])
    })

    it('records a color custom property as a color value from a css variable', () => {
        const collection = collector.collect('a.css', ':root { --background: #00acc1; --h: 56px; }')

        assert.deepEqual(collection.observations, [{ kind: 'color', value: '#00acc1', source: 'css-variable', file: 'a.css', line: 1 }])
    })

    it('does not treat an HSL triple as a color', () => {
        const collection = collector.collect('a.css', ':root { --primary: 0 0% 3.9%; }')

        assert.deepEqual(collection.observations, [])
        assert.equal(collection.cssVariables[0].value, '0 0% 3.9%')
    })

    it('collects breakpoints from media queries', () => {
        const css = '@media (min-width: 768px) and (max-width:1024px) {\n  .a { color: red; }\n}\n@media (width >= 640px) { .b { top: 0 } }'

        const collection = collector.collect('a.css', css)

        assert.deepEqual(collection.observations.filter(o => o.kind === 'breakpoint').map(o => [o.value, o.line]), [['min-width: 768px', 1], ['max-width: 1024px', 1], ['width >= 640px', 4]])
    })

    it('collects the classes of @apply as raw class names', () => {
        const css = '.btn {\n  @apply px-4 hover:bg-cyan-800 !important;\n}'

        const collection = collector.collect('a.css', css)

        assert.deepEqual(collection.classUsages, [
            { name: 'px-4', origin: 'apply', file: 'a.css', line: 2 },
            { name: 'hover:bg-cyan-800', origin: 'apply', file: 'a.css', line: 2 },
        ])
    })

    it('throws a SourceParseError with the line when the css is broken', () => {
        assert.throws(() => collector.collect('a.css', '.a {\n  color: red;\n}\n}}'), (error: unknown) => error instanceof SourceParseError && error.line === 4)
    })
})

describe('CssCollector variable references and theme blocks', () => {

    it('records every var() reference with the property it is in and whether it is the whole value', () => {
        const css = '.a {\n  color: var(--fg);\n  box-shadow: 0 0 1px var(--shadow, red);\n}\n:root {\n  --alias: var(--fg);\n}\n'

        const { variableReferences } = collector.collect('a.css', css)

        assert.deepEqual(variableReferences, [
            { name: '--fg', property: 'color', direct: true, file: 'a.css', line: 2 },
            { name: '--shadow', property: 'box-shadow', direct: false, file: 'a.css', line: 3 },
            { name: '--fg', property: '--alias', direct: true, file: 'a.css', line: 6 },
        ])
    })

    it('records a theme block for a rule under .dark or a theme attribute that declares custom properties', () => {
        const css = ':root { --a: 1px; }\n.dark {\n  --a: 2px;\n}\n[data-theme="ocean"], html.light { --b: red; }\n'

        const { themeBlocks } = collector.collect('a.css', css)

        assert.deepEqual(themeBlocks, [
            { selector: '.dark', token: 'dark', file: 'a.css', line: 2 },
            { selector: '[data-theme="ocean"]', token: 'ocean', file: 'a.css', line: 5 },
            { selector: 'html.light', token: 'light', file: 'a.css', line: 5 },
        ])
    })

    it('does not treat :root, component classes or rules without custom properties as theme blocks', () => {
        const css = ':root { --a: 1px; }\nhtml { --b: 1px; }\n.card { --c: 1px; }\n.dark { color: white; }\n.dark .card { --d: 1px; }\n'

        assert.deepEqual(collector.collect('a.css', css).themeBlocks, [])
    })
})