import type { ReactNode } from 'react'
import type { SemanticEntry } from '../../../packages/toto-design/scripts/tokens/TokenCatalog'
import { shortName } from '../lib/tokenCatalog'
import { TokenNames } from './TokenNames'

/**
 * One row per token of a scale: a visual of the token, its name and value, and the names to use.
 * `visual` draws the token; it gets the CSS variable of the token to use as its value.
 */
export function ScaleTable({ title, entries, visual }: { title: string, entries: SemanticEntry[], visual: (cssVar: string) => ReactNode }) {

    return (
        <table className="mb-6 w-full border-collapse text-left text-base last:mb-0">
            <caption className="pb-2 text-left text-xl font-semibold">{title}</caption>
            <thead>
                <tr className="border-b border-strong text-sm text-secondary">
                    <th scope="col">Token</th>
                    <th scope="col">Value</th>
                    <th scope="col">Primitive</th>
                    <th scope="col">Preview</th>
                    <th scope="col">Use</th>
                </tr>
            </thead>
            <tbody>
                {entries.map(entry => (
                    <tr key={entry.name} className="border-b border-default align-middle">
                        <th scope="row" className="py-2 pr-4 font-semibold">{shortName(entry)}</th>
                        <td className="pr-4">{entry.value}</td>
                        <td className="pr-4">{entry.reference}</td>
                        <td className="pr-4">{visual(entry.cssVar)}</td>
                        <td className="py-2"><TokenNames entry={entry} /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
