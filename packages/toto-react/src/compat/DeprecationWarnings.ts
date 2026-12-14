/**
 * Logs each deprecation warning once per page load, and never in production.
 *
 * Every compatibility export asks its warnings instance to warn when it renders; the instance remembers which exports it
 * already warned about, so a component rendered a hundred times logs a single line.
 */
export class DeprecationWarnings {

    private readonly warned = new Set<string>()      // The exports already warned about.

    /**
     * Warns that an export is deprecated, unless it already did or the app runs in production.
     *
     * @param {string} exportName - The deprecated export, e.g. "RoundButton".
     * @param {string} replacement - The toto-design export that replaces it, e.g. "Button".
     *
     * @returns {void}
     */
    warn(exportName: string, replacement: string): void {

        if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return
        if (this.warned.has(exportName)) return

        this.warned.add(exportName)

        console.warn(`toto-react: ${exportName} is deprecated, use ${replacement} from toto-design. See its migration table.`)
    }
}

/** The instance shared by all compatibility exports. */
export const deprecationWarnings = new DeprecationWarnings()
