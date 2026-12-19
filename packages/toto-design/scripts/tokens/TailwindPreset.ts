import { cssVarName, kebab } from './naming.js'
import { Token, TokenSet } from './model.js'

/** How a group of semantic colors maps to a Tailwind utility. */
interface ColorGroupMapping {
    themeKey: string        // The Tailwind theme key, which decides the utility (textColor -> text-*).
    keepGroup: boolean      // Whether the group stays in the class name (surface-card) or not (muted).
    utility: string         // The class prefix of the theme key, e.g. 'text' for textColor.
}

/** The color groups. A group that is not here (feedback) is only available as CSS variable. */
const COLOR_GROUPS: Record<string, ColorGroupMapping> = {
    text: { themeKey: 'textColor', keepGroup: false, utility: 'text' },
    border: { themeKey: 'borderColor', keepGroup: false, utility: 'border' },
    surface: { themeKey: 'backgroundColor', keepGroup: true, utility: 'bg' },
    state: { themeKey: 'backgroundColor', keepGroup: true, utility: 'bg' },
}

/** A token group that maps one to one to a Tailwind theme key, with var() values. */
interface ScaleMapping {
    themeKey: string        // The Tailwind theme key.
    utility: string         // The class prefix, e.g. 'rounded' for borderRadius. For spacing, the padding utility stands for all of them.
}

const SCALES: Record<string, ScaleMapping> = {
    fontSize: { themeKey: 'fontSize', utility: 'text' },
    fontWeight: { themeKey: 'fontWeight', utility: 'font' },
    lineHeight: { themeKey: 'lineHeight', utility: 'leading' },
    spacing: { themeKey: 'spacing', utility: 'p' },
    radius: { themeKey: 'borderRadius', utility: 'rounded' },
    shadow: { themeKey: 'boxShadow', utility: 'shadow' },
    fontFamily: { themeKey: 'fontFamily', utility: 'font' },
    zIndex: { themeKey: 'zIndex', utility: 'z' },
    motion: { themeKey: 'transitionDuration', utility: 'duration' },
}

/** The breakpoints go to `screens` with their literal value, because media queries cannot use var(). */
const BREAKPOINT_GROUP = 'breakpoint'

type ThemeSection = Record<string, string>

/** The Tailwind 3 preset. */
export interface Preset {
    theme: Record<string, ThemeSection>     // Every key is set at the top level of the theme, so it replaces Tailwind's defaults.
}

/**
 * Builds the Tailwind 3 preset from the semantic tokens.
 */
export class TailwindPreset {

    /**
     * Builds the preset object.
     *
     * Rules:
     * - Every theme key that tokens can fill is replaced, also when there is no token for it, so Tailwind defaults never leak in.
     * - Only semantic tokens are exposed.
     *
     * @param {TokenSet} set - The resolved tokens.
     *
     * @returns {Preset} The preset.
     */
    build(set: TokenSet): Preset {

        const theme: Record<string, ThemeSection> = { colors: {}, screens: {}, textColor: {}, borderColor: {}, backgroundColor: {} }

        for (const scale of Object.values(SCALES)) theme[scale.themeKey] = {}

        for (const token of set.semantic) this.addToTheme(theme, token)

        return { theme }
    }

    /**
     * Serializes the preset as a CommonJS module, the form Tailwind 3 configs load.
     *
     * @param {TokenSet} set - The resolved tokens.
     *
     * @returns {string} The content of tailwind-preset.js.
     */
    toSource(set: TokenSet): string {

        return `// Generated from tokens/*.json by scripts/build-tokens.ts. Do not edit by hand.\nmodule.exports = ${JSON.stringify(this.build(set), null, 2)}\n`
    }

    /**
     * Names the Tailwind class that a semantic token is available as. This is the only place where that name is decided.
     *
     * @param {Token} token - A semantic token.
     *
     * @returns {string | undefined} The class, e.g. 'bg-surface-card'; 'md:' for a breakpoint; undefined when the token is only a CSS variable.
     */
    className(token: Token): string | undefined {

        const [group, ...rest] = token.path

        if (group === BREAKPOINT_GROUP) return `${this.classKey(rest)}:`
        if (group === 'color') return this.colorClassName(token)
        if (group in SCALES) return `${SCALES[group].utility}-${this.classKey(rest)}`

        return undefined
    }

    private colorClassName(token: Token): string | undefined {

        const [, colorGroup, ...rest] = token.path
        const mapping = COLOR_GROUPS[colorGroup]

        return mapping ? `${mapping.utility}-${this.classKey(mapping.keepGroup ? [colorGroup, ...rest] : rest)}` : undefined
    }

    private addToTheme(theme: Record<string, ThemeSection>, token: Token): void {

        const [group, ...rest] = token.path

        if (group === 'color') return this.addColor(theme, token)
        if (group === BREAKPOINT_GROUP) theme.screens[this.classKey(rest)] = token.value
        else if (group in SCALES) theme[SCALES[group].themeKey][this.classKey(rest)] = `var(${cssVarName(token.path)})`
    }

    private addColor(theme: Record<string, ThemeSection>, token: Token): void {

        const [, colorGroup, ...rest] = token.path
        const mapping = COLOR_GROUPS[colorGroup]

        if (!mapping) return

        theme[mapping.themeKey][this.classKey(mapping.keepGroup ? [colorGroup, ...rest] : rest)] = `var(${cssVarName(token.path)})`
    }

    /** The name of a token in a class, e.g. ['surface', 'card'] -> 'surface-card'. */
    private classKey(segments: string[]): string {

        return segments.map(kebab).join('-')
    }
}
