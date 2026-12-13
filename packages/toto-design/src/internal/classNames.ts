/**
 * Joins class names, skipping the ones that are not set.
 *
 * @param {(string | false | undefined)[]} names - Class names, or falsy values to skip.
 *
 * @returns {string} The class attribute value.
 */
export function classNames(...names: (string | false | undefined)[]): string {

    return names.filter(Boolean).join(' ')
}
