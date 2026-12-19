import { Oklch } from './Oklch.js'

export const RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const

export type RampStep = typeof RAMP_STEPS[number]

export type Ramp = Record<RampStep, string>

/** A color that must appear unchanged on one step of the ramp. */
export interface RampAnchor {
    step: RampStep
    hex: string
}

/** Describes a ramp by its hue and its peak chroma, or by an anchor color that gives both. */
export interface RampSpec {
    hue?: number
    chroma?: number
    anchor?: RampAnchor
}

const LIGHTNESS: Record<RampStep, number> = { '50': 0.975, '100': 0.945, '200': 0.89, '300': 0.82, '400': 0.74, '500': 0.66, '600': 0.57, '700': 0.48, '800': 0.4, '900': 0.32, '950': 0.24 }

const CHROMA_SHARE: Record<RampStep, number> = { '50': 0.12, '100': 0.25, '200': 0.45, '300': 0.68, '400': 0.88, '500': 1, '600': 0.96, '700': 0.82, '800': 0.66, '900': 0.52, '950': 0.4 }

/** Generates a 50-950 color ramp in OKLCH: a fixed lightness curve, a constant hue and a bell-shaped chroma. */
export class RampGenerator {

    generate(spec: RampSpec): Ramp {

        const anchor = spec.anchor ? Oklch.fromHex(spec.anchor.hex) : undefined
        const hue = anchor?.h ?? spec.hue ?? 0
        const chroma = anchor ? anchor.c / CHROMA_SHARE[spec.anchor!.step] : spec.chroma ?? 0
        const lightness = this.lightnessCurve(spec.anchor?.step, anchor?.l)

        const ramp = {} as Ramp

        for (const step of RAMP_STEPS) ramp[step] = Oklch.toHex({ l: lightness[step], c: chroma * CHROMA_SHARE[step], h: hue })

        if (spec.anchor) ramp[spec.anchor.step] = spec.anchor.hex

        return ramp
    }

    /** The lightness curve, bent so that it passes through the anchor lightness while staying strictly decreasing. */
    private lightnessCurve(anchorStep?: RampStep, anchorLightness?: number): Record<RampStep, number> {

        if (!anchorStep || anchorLightness === undefined) return LIGHTNESS

        const curve = {} as Record<RampStep, number>
        const base = LIGHTNESS[anchorStep]

        for (const step of RAMP_STEPS) {
            const lighter = LIGHTNESS[step] > base

            curve[step] = lighter ? anchorLightness + (LIGHTNESS[step] - base) * (1 - anchorLightness) / (1 - base) : anchorLightness * LIGHTNESS[step] / base
        }

        return curve
    }
}
