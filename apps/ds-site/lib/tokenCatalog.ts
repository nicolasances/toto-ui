import catalogJson from 'toto-design/tokens/catalog.json'
import type { PrimitiveEntry, SemanticEntry, TokenCatalogData } from '../../../packages/toto-design/scripts/tokens/TokenCatalog'

const catalog = catalogJson as TokenCatalogData

/** The token name without its group, e.g. 'color.text.muted' in group 'color.text' -> 'muted'. */
export function shortName(entry: PrimitiveEntry): string {

    return entry.name.split('.').slice(entry.group.split('.').length).join('.') || entry.name
}

/** The semantic tokens of a group, e.g. 'color.text' or 'spacing', in the order of the token file. */
export function semanticTokens(group: string): SemanticEntry[] {

    return catalog.semantic.filter(entry => entry.group === group)
}

/** The distinct semantic color groups (the uses), e.g. ['color.text', 'color.surface']. */
export function semanticColorGroups(): string[] {

    return [...new Set(catalog.semantic.filter(entry => entry.type === 'color').map(entry => entry.group))]
}

/** The primitive colors, grouped by hue, in the order of the token file. */
export function primitiveColorGroups(): { group: string, entries: PrimitiveEntry[] }[] {

    const colors = catalog.primitives.filter(entry => entry.type === 'color')

    return [...new Set(colors.map(entry => entry.group))].map(group => ({ group, entries: colors.filter(entry => entry.group === group) }))
}
