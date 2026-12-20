import { Screen, Stack } from 'toto-design'
import { ColorTable } from '../../../components/ColorTable'
import { PrimitiveColors } from '../../../components/PrimitiveColors'
import { BreakpointScale, MotionScale, RadiusScale, ShadowScale, SizeScale, SpacingScale, TypeScale, ZIndexScale } from '../../../components/Scales'
import { PageTitle } from '../../../components/PageTitle'
import { Panel } from '../../../components/Panel'
import { semanticColorGroups, semanticTokens } from '../../../lib/tokenCatalog'

export const metadata = { title: 'Tokens - Toto Design System' }

/**
 * The Tokens page. Generated at build time from the token catalog of toto-design, so nothing here is written by hand.
 */
export default function TokensPage() {

    return (
        <Screen>
            <Stack gap="6">
                <PageTitle title="Tokens" icon={{src: "/icons/token.svg", size: "xl"}}>Use the semantic tokens only. Each one is available as a CSS variable and, where it has one, as a Tailwind class. Click a name to copy it.</PageTitle>

                <Panel id="colors" title="Colors">
                    <Note>Semantic colors, grouped by use.</Note>
                    {semanticColorGroups().map(group => <ColorTable key={group} title={group.replace('color.', '')} entries={semanticTokens(group)} />)}
                </Panel>
                <Panel id="primitive-colors" title="Primitive palette">
                    <Note>What the semantic colors point to.</Note>
                    <PrimitiveColors />
                </Panel>
                <Panel id="typography" title="Typography">
                    <Note>Rendered in Comfortaa.</Note>
                    <TypeScale />
                </Panel>
                <Panel id="spacing" title="Spacing"><SpacingScale /></Panel>
                <Panel id="radius" title="Radius"><RadiusScale /></Panel>
                <Panel id="shadow" title="Shadow"><ShadowScale /></Panel>
                <Panel id="motion" title="Motion">
                    <Note>Animation durations. Used as var(--tds-motion-*) or duration-* classes.</Note>
                    <MotionScale />
                </Panel>
                <Panel id="z-index" title="Z-index"><ZIndexScale /></Panel>
                <Panel id="breakpoints" title="Breakpoints">
                    <Note>Used as md:, lg:, xl: and 2xl: variants.</Note>
                    <BreakpointScale />
                </Panel>
                <Panel id="sizes" title="Layout sizes">
                    <Note>Header, footer and sidebar sizes, and the bottom fade height.</Note>
                    <SizeScale />
                </Panel>
            </Stack>
        </Screen>
    )
}

/** The sentence under a panel title, saying what the panel shows. */
function Note({ children }: { children: string }) {

    return <p className="text-lg text-secondary">{children}</p>
}
