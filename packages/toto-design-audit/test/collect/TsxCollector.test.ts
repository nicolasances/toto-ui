import assert from 'node:assert/strict'
import { TsxCollector } from '../../src/collect/TsxCollector.js'
import { SourceParseError } from '../../src/model/errors.js'

const collector = new TsxCollector()

describe('TsxCollector inline styles', () => {

    it('collects literal values of a style prop with file and line', () => {
        const tsx = 'export const A = () => (\n  <div style={{ color: "#FFF", paddingLeft: 8, fontWeight: 600 }} />\n)\n'

        const { observations } = collector.collect('a.tsx', tsx)

        assert.deepEqual(observations, [
            { kind: 'color', value: '#fff', source: 'inline-style', file: 'a.tsx', line: 2 },
            { kind: 'spacing', value: '8px', source: 'inline-style', file: 'a.tsx', line: 2 },
            { kind: 'fontWeight', value: '600', source: 'inline-style', file: 'a.tsx', line: 2 },
        ])
    })

    it('does not add px to unitless properties and keeps 0 as 0', () => {
        const { observations } = collector.collect('a.tsx', 'const A = <div style={{ opacity: 0.5, zIndex: 10, lineHeight: 1.5, margin: 0, width: 100 }} />')

        assert.deepEqual(observations.map(o => [o.kind, o.value]), [['opacity', '0.5'], ['zIndex', '10'], ['lineHeight', '1.5'], ['spacing', '0'], ['size', '100px']])
    })

    it('reads string literals, templates without substitutions and quoted keys', () => {
        const { observations } = collector.collect('a.tsx', 'const A = <div style={{ "font-size": `12px`, borderRadius: \'4px\' }} />')

        assert.deepEqual(observations.map(o => [o.kind, o.value]), [['fontSize', '12px'], ['radius', '4px']])
    })

    it('lists values built at runtime as unresolved and never guesses them', () => {
        const tsx = 'const A = () => <div style={{ color: theme.primary, width: `${size}px`, height: ok ? 1 : 2 }} />'

        const { observations, unresolved } = collector.collect('a.tsx', tsx)

        assert.deepEqual(observations, [])
        assert.deepEqual(unresolved.map(u => [u.line, u.reason, u.snippet]), [
            [1, 'Inline style value built at runtime', 'color: theme.primary'],
            [1, 'Inline style value built at runtime', 'width: `${size}px`'],
            [1, 'Inline style value built at runtime', 'height: ok ? 1 : 2'],
        ])
    })

    it('ignores runtime values of properties that are not tracked', () => {
        const { unresolved } = collector.collect('a.tsx', 'const A = <div style={{ display: mode, transform: t }} />')

        assert.deepEqual(unresolved, [])
    })

    it('lists a style prop that is not an object literal as unresolved', () => {
        const { unresolved } = collector.collect('a.tsx', 'const A = <div style={styles} />')

        assert.deepEqual(unresolved.map(u => [u.reason, u.snippet]), [['Inline style is not an object literal', 'styles']])
    })

    it('lists a spread inside a style object as unresolved', () => {
        const { unresolved } = collector.collect('a.tsx', 'const A = <div style={{ ...base, color: "#fff" }} />')

        assert.deepEqual(unresolved.map(u => [u.reason, u.snippet]), [['Inline style spread built at runtime', '...base']])
    })
})

describe('TsxCollector class names', () => {

    it('collects the classes of a className string', () => {
        const { classUsages } = collector.collect('a.tsx', 'const A = <div className="flex  md:px-4 bg-[#fff]" />')

        assert.deepEqual(classUsages.map(c => [c.name, c.origin, c.line]), [['flex', 'className', 1], ['md:px-4', 'className', 1], ['bg-[#fff]', 'className', 1]])
    })

    it('collects the classes of a className expression with literals and conditionals', () => {
        const { classUsages, unresolved } = collector.collect('a.tsx', 'const A = <div className={active ? "on" : "off"} />')

        assert.deepEqual(classUsages.map(c => c.name), ['on', 'off'])
        assert.deepEqual(unresolved, [])
    })

    it('collects cn() and clsx() arguments: strings, arrays, objects and logical expressions', () => {
        const tsx = 'const A = () => <div className={cn("a b", cond && "c", [d ? "e" : "f"], { g: x, "h-1": y })} />\nconst B = clsx("z")'

        const { classUsages } = collector.collect('a.tsx', tsx)

        assert.deepEqual(classUsages.map(c => [c.name, c.origin, c.line]), [['a', 'cn', 1], ['b', 'cn', 1], ['c', 'cn', 1], ['e', 'cn', 1], ['f', 'cn', 1], ['g', 'cn', 1], ['h-1', 'cn', 1], ['z', 'clsx', 2]])
    })

    it('does not count a nested cn() call twice', () => {
        const { classUsages } = collector.collect('a.tsx', 'const A = cn("a", x && cn("b"))')

        assert.deepEqual(classUsages.map(c => c.name), ['a', 'b'])
    })

    it('collects cva() base classes, variant classes and compound variant classes, but not variant names', () => {
        const tsx = `const button = cva("base", {
  variants: { size: { sm: "text-sm", lg: ["text-lg", "px-8"] } },
  compoundVariants: [{ size: "sm", class: "compound" }],
  defaultVariants: { size: "sm" },
})`

        const { classUsages } = collector.collect('a.tsx', tsx)

        assert.deepEqual(classUsages.map(c => [c.name, c.origin, c.line]), [['base', 'cva', 1], ['text-sm', 'cva', 2], ['text-lg', 'cva', 2], ['px-8', 'cva', 2], ['compound', 'cva', 3]])
    })

    it('lists class names built at runtime as unresolved', () => {
        const tsx = 'const A = () => <div className={styles.box} />\nconst B = cn("a", className, `x-${size}`)'

        const { classUsages, unresolved } = collector.collect('a.tsx', tsx)

        assert.deepEqual(classUsages.map(c => c.name), ['a'])
        assert.deepEqual(unresolved.map(u => [u.line, u.reason, u.snippet]), [
            [1, 'Class name built at runtime', 'styles.box'],
            [2, 'Class name built at runtime', 'className'],
            [2, 'Class name built at runtime', '`x-${size}`'],
        ])
    })

    it('ignores calls of other functions and props with other names', () => {
        const { classUsages, unresolved } = collector.collect('a.tsx', 'const A = <Foo class="a" classNames="b" onClick={() => track("c")} />')

        assert.deepEqual(classUsages, [])
        assert.deepEqual(unresolved, [])
    })
})

describe('TsxCollector parsing', () => {

    it('parses jsx in .jsx files', () => {
        const { observations } = collector.collect('a.jsx', 'const A = () => <div style={{ color: "#fff" }} />')

        assert.equal(observations.length, 1)
    })

    it('throws a SourceParseError with the line when the file cannot be parsed', () => {
        assert.throws(() => collector.collect('a.tsx', 'const A = (\n  <div>\n'), (error: unknown) => error instanceof SourceParseError && error.line >= 1)
    })
})

describe('TsxCollector literal text', () => {

    it('records the words of every string literal, whatever the place', () => {
        const tsx = 'export const A = () => <html className="dark flex">{cond ? "x" : \'light\'}</html>\n'

        const { stringWords } = collector.collect('a.tsx', tsx)

        assert.ok(['dark', 'flex', 'light', 'x'].every(word => stringWords.has(word)))
    })

    it('records var() references in literals, with the CSS property when it is the value of an object property', () => {
        const tsx = 'export const A = () => (\n  <div style={{ backgroundColor: "var(--bg)" }} className="text-[var(--fg)]" />\n)\n'

        const { variableReferences } = collector.collect('a.tsx', tsx)

        assert.deepEqual(variableReferences, [
            { name: '--bg', property: 'background-color', direct: true, file: 'a.tsx', line: 2 },
            { name: '--fg', direct: false, file: 'a.tsx', line: 2 },
        ])
    })
})