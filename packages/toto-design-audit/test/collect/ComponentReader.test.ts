import assert from 'node:assert/strict'
import { TsxCollector } from '../../src/collect/TsxCollector.js'

const collector = new TsxCollector()

describe('TsxCollector component definitions', () => {

    it('finds function, arrow, class, forwardRef and memo components that render JSX', () => {
        const tsx = [
            'export function Alpha() { return <div /> }',
            'export const Beta = () => <div />',
            'const Gamma = React.forwardRef((props, ref) => <div ref={ref} />)',
            'export const Delta = memo(function Delta() { return <p /> })',
            'export class Epsilon extends Component { render() { return <i /> } }',
        ].join('\n')

        const { componentDefinitions } = collector.collect('a.tsx', tsx)

        assert.deepEqual(componentDefinitions.map(definition => [definition.name, definition.line]), [['Alpha', 1], ['Beta', 2], ['Gamma', 3], ['Delta', 4], ['Epsilon', 5]])
    })

    it('ignores lowercase functions, capitalized functions without JSX and capitalized constants', () => {
        const tsx = 'function helper() { return <div /> }\nexport function Build() { return 1 }\nexport const LIMIT = 5\nexport const Config = { a: <b /> }\n'

        assert.deepEqual(collector.collect('a.tsx', tsx).componentDefinitions, [])
    })

    it('records how each component is exported', () => {
        const tsx = [
            'export function Named() { return <a /> }',
            'export default function Main() { return <a /> }',
            'function Hidden() { return <a /> }',
            'function Later() { return <a /> }',
            'function Renamed() { return <a /> }',
            'export { Later, Renamed as Other }',
        ].join('\n')

        const { componentDefinitions } = collector.collect('a.tsx', tsx)

        assert.deepEqual(componentDefinitions.map(definition => [definition.name, definition.exportedAs]), [['Named', ['Named']], ['Main', ['default']], ['Hidden', []], ['Later', ['Later']], ['Renamed', ['Other']]])
    })

    it('treats `export default Name` as the default export of that component', () => {
        const { componentDefinitions } = collector.collect('a.tsx', 'const Page = () => <main />\nexport default Page\n')

        assert.deepEqual(componentDefinitions[0].exportedAs, ['default'])
    })
})

describe('TsxCollector imports', () => {

    it('reads default, named, renamed and namespace imports with the specifier', () => {
        const tsx = 'import Main, { A, B as Bee } from "./x"\nimport * as ui from "toto-react"\nimport "./side-effect"\n'

        const { moduleImports } = collector.collect('a.tsx', tsx)

        assert.deepEqual(moduleImports.map(entry => [entry.specifier, entry.names, entry.file]), [['./x', ['default', 'A', 'B'], 'a.tsx'], ['toto-react', ['*'], 'a.tsx'], ['./side-effect', [], 'a.tsx']])
    })

    it('skips type-only imports', () => {
        const { moduleImports } = collector.collect('a.tsx', 'import type { Props } from "./x"\nimport { type Other, Real } from "./y"\n')

        assert.deepEqual(moduleImports.map(entry => [entry.specifier, entry.names]), [['./y', ['Real']]])
    })
})
