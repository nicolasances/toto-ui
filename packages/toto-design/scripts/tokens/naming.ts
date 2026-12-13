/**
 * Converts a camelCase token path segment to kebab-case.
 *
 * @param {string} segment - A segment of a token path, e.g. 'fontSize'.
 *
 * @returns {string} The kebab-case segment, e.g. 'font-size'.
 */
export function kebab(segment: string): string {

    return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

/**
 * Derives the name of the CSS custom property of a token from its path. This is the only place where that name is decided.
 *
 * @param {string[]} path - The path of the token, e.g. ['color', 'text', 'muted'].
 *
 * @returns {string} The custom property name, e.g. '--tds-color-text-muted'.
 */
export function cssVarName(path: string[]): string {

    return `--tds-${path.map(kebab).join('-')}`
}
