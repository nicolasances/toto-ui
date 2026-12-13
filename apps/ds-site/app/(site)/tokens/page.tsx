import { ColorTable } from '../../../components/ColorTable'
import { PrimitiveColors } from '../../../components/PrimitiveColors'
import { BreakpointScale, RadiusScale, ShadowScale, SizeScale, SpacingScale, TypeScale, ZIndexScale } from '../../../components/Scales'
import { TokenSection } from '../../../components/TokenSection'
import { semanticColorGroups, semanticTokens } from '../../../lib/tokenCatalog'

export const metadata = { title: 'Tokens - Toto design system' }

/**
 * The Tokens page. Generated at build time from the token catalog of toto-design, so nothing here is written by hand.
 */
export default function TokensPage() {

    return (
        <main className="mx-auto max-w-5xl p-6">
            <h1 className="mb-2 text-4xl font-bold text-inverse">Tokens</h1>
            <p className="mb-8 text-lg text-inverse">Use the semantic tokens only. Each one is available as a CSS variable and, where it has one, as a Tailwind class. Click a name to copy it.</p>

            <TokenSection id="colors" title="Colors" note="Semantic colors, grouped by use.">
                {semanticColorGroups().map(group => <ColorTable key={group} title={group.replace('color.', '')} entries={semanticTokens(group)} />)}
            </TokenSection>
            <TokenSection id="primitive-colors" title="Primitive palette" note="What the semantic colors point to.">
                <PrimitiveColors />
            </TokenSection>
            <TokenSection id="typography" title="Typography" note="Rendered in Comfortaa."><TypeScale /></TokenSection>
            <TokenSection id="spacing" title="Spacing"><SpacingScale /></TokenSection>
            <TokenSection id="radius" title="Radius"><RadiusScale /></TokenSection>
            <TokenSection id="shadow" title="Shadow"><ShadowScale /></TokenSection>
            <TokenSection id="z-index" title="Z-index"><ZIndexScale /></TokenSection>
            <TokenSection id="breakpoints" title="Breakpoints" note="Used as md: and lg: variants."><BreakpointScale /></TokenSection>
            <TokenSection id="sizes" title="Layout sizes" note="Header and footer heights."><SizeScale /></TokenSection>
        </main>
    )
}
