import type { SemanticEntry } from '../../../packages/toto-design/scripts/tokens/TokenCatalog'
import { shortName } from '../lib/tokenCatalog'
import { TokenNames } from './TokenNames'

/**
 * The semantic colors of one use (text, surface...), with swatch, value, primitive, CSS variable and Tailwind class.
 */
export function ColorTable({ title, entries }: { title: string, entries: SemanticEntry[] }) {

    return (
        <table className="mb-6 w-full border-collapse text-left text-base last:mb-0">
            <caption className="pb-2 text-left text-xl font-semibold">{title}</caption>
            <thead>
                <tr className="border-b border-default text-sm text-secondary">
                    <th scope="col" className="w-12 py-1">Color</th>
                    <th scope="col">Token</th>
                    <th scope="col">Value</th>
                    <th scope="col">Primitive</th>
                    <th scope="col">Use</th>
                </tr>
            </thead>
            <tbody>
                {entries.map(entry => (
                    <tr key={entry.name} className="border-b border-subtle align-middle">
                        <td className="py-2"><span aria-hidden className="block h-8 w-10 rounded-md border border-default" style={{ background: `var(${entry.cssVar})` }} /></td>
                        <th scope="row" className="pr-4 font-semibold">{shortName(entry)}</th>
                        <td className="pr-4">{entry.value}</td>
                        <td className="pr-4">{entry.reference}</td>
                        <td className="py-2"><TokenNames entry={entry} /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
