import type { SemanticEntry } from '../../../packages/toto-design/scripts/tokens/TokenCatalog'
import { CopyValue } from './CopyValue'

/**
 * The names to use for a token: its CSS variable as var(...) and its Tailwind class, both ready to copy.
 */
export function TokenNames({ entry }: { entry: SemanticEntry }) {

    return (
        <div className="flex flex-wrap gap-2">
            <CopyValue value={`var(${entry.cssVar})`} />
            {entry.tailwindClass ? <CopyValue value={entry.tailwindClass} /> : <span className="text-sm text-secondary">CSS variable only</span>}
        </div>
    )
}
