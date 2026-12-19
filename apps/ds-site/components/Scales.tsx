import { semanticTokens } from '../lib/tokenCatalog'
import { ScaleTable } from './ScaleTable'

const SAMPLE = 'Pack my box with five dozen liquor jugs'

/** The type scale, rendered in the font family token, with the weights and line heights. */
export function TypeScale() {

    return (
        <>
            <ScaleTable title="Font size" entries={semanticTokens('fontSize')} visual={cssVar => <span className="whitespace-nowrap" style={{ fontFamily: 'var(--tds-font-family-base)', fontSize: `var(${cssVar})` }}>{SAMPLE}</span>} />
            <ScaleTable title="Font weight" entries={semanticTokens('fontWeight')} visual={cssVar => <span className="text-2xl" style={{ fontFamily: 'var(--tds-font-family-base)', fontWeight: `var(${cssVar})` }}>Comfortaa</span>} />
            <ScaleTable title="Line height" entries={semanticTokens('lineHeight')} visual={cssVar => <span className="block w-full bg-state-hover text-base" style={{ lineHeight: `var(${cssVar})` }}>Two lines of text<br />to show the line height</span>} />
            <ScaleTable title="Font family" entries={semanticTokens('fontFamily')} visual={cssVar => <span className="text-2xl" style={{ fontFamily: `var(${cssVar})` }}>Comfortaa</span>} />
        </>
    )
}

/** The spacing scale, as bars of the spacing width. */
export function SpacingScale() {

    return <ScaleTable title="Spacing" entries={semanticTokens('spacing')} visual={cssVar => <span className="block h-3 rounded-sm bg-surface-accent" style={{ width: `var(${cssVar})` }} />} />
}

/** The radius scale, as squares with that corner radius. */
export function RadiusScale() {

    return <ScaleTable title="Radius" entries={semanticTokens('radius')} visual={cssVar => <span className="block h-10 w-16 border-2 border-strong bg-surface-raised" style={{ borderRadius: `var(${cssVar})` }} />} />
}

/** The shadow scale, as cards with that shadow. */
export function ShadowScale() {

    return <ScaleTable title="Shadow" entries={semanticTokens('shadow')} visual={cssVar => <span className="block h-10 w-16 rounded-md bg-surface-raised" style={{ boxShadow: `var(${cssVar})` }} />} />
}

/** The animation durations, as the number only: a bar cannot show how long something takes. */
export function MotionScale() {

    return <ScaleTable title="Motion" entries={semanticTokens('motion')} visual={() => null} />
}

/** The z-index layers, in order, as the number only: stacking cannot be shown on its own. */
export function ZIndexScale() {

    return <ScaleTable title="Z-index" entries={semanticTokens('zIndex')} visual={() => null} />
}

/** The breakpoints, as bars as wide as the breakpoint. */
export function BreakpointScale() {

    return <ScaleTable title="Breakpoints" entries={semanticTokens('breakpoint')} visual={cssVar => <span className="block h-3 max-w-full rounded-sm bg-surface-accent" style={{ width: `var(${cssVar})` }} />} />
}

/** The header and footer heights, as bars of that height. */
export function SizeScale() {

    return <ScaleTable title="Layout sizes" entries={semanticTokens('size')} visual={cssVar => <span className="block w-16 rounded-sm bg-surface-accent" style={{ height: `var(${cssVar})` }} />} />
}
