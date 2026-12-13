import { cssVarName, kebab } from './naming.js'
import { Token, TokenSet } from './model.js'

/** How a group of semantic colors maps to a Tailwind utility. */
interface ColorGroupMapping {
    themeKey: string        // The Tailwind theme key, which decides the utility (textColor -> text-*).
    keepGroup: boolean      // Whether the group stays in the class name (surface-card) or not (muted).
}

/** The color groups. A group that is not here (status) is only available as CSS variable. */
const COLOR_GROUPS: Record<string, ColorGroupMapping> = {
    text: { themeKey: 'textColor', keepGroup: false },
    border: { themeKey: 'borderColor', keepGroup: false },
    surface: { themeKey: 'backgroundColor', keepGroup: true },
    action: { themeKey: 'backgroundColor', keepGroup: true },
}

/** The token groups that map one to one to a Tailwind theme key, with var() values. */
const SCALES: Record<string, string> = {
    fontSize: 'fontSize',
    fontWeight: 'fontWeight',
    lineHeight: 'lineHeight',
    spacing: 'spacing',
    radius: 'borderRadius',
    shadow: 'boxShadow',
    fontFamily: 'fontFamily',
    zIndex: 'zIndex',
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

        for (const themeKey of Object.values(SCALES)) theme[themeKey] = {}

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

    private addToTheme(theme: Record<string, ThemeSection>, token: Token): void {

        const [group, ...rest] = token.path

        if (group === 'color') return this.addColor(theme, token)
        if (group === BREAKPOINT_GROUP) theme.screens[this.classKey(rest)] = token.value
        else if (group in SCALES) theme[SCALES[group]][this.classKey(rest)] = `var(${cssVarName(token.path)})`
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
