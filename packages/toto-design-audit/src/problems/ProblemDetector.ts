import { isColorProperty } from '../collect/declarationClassifier.js'
import { isColorLiteral } from '../collect/cssValueSyntax.js'
import { Collection, CssVariableDeclaration, VariableReference } from '../model/Collection.js'
import { PROBLEM_KINDS, Problem } from '../model/inventory.js'

const TAILWIND_VARIABLE = '--tw-'
const BARE_KEYWORD = /^[a-z-]+$/i
const MAX_LISTED_USES = 3

/** Flags broken or dead declarations. Only flags: it never changes the inventory. */
export class ProblemDetector {

    /**
     * Finds the problems of a collection.
     *
     * Rules:
     * - A variable is unused when no `var()` anywhere refers to it: not in CSS (other variables included), not in a string of a component, not in a Tailwind class in use. When Tailwind classes exist but could not be resolved, their uses are unknown, so unused variables are not reported.
     * - A variable is an invalid color when its declared value is not a color and a property that takes a color uses it as its whole value (`color: var(--x)` with `--x: 0 0% 3.9%`). Used inside `hsl(var(--x))` it is fine. Values with a function or a `var()` are not judged.
     * - A theme block is unused when nothing in the components has a string with the class (or attribute value) it needs.
     *
     * @param {Collection} collection - What the collectors found, including the Tailwind uses.
     *
     * @returns {Problem[]} The problems, sorted by kind, file, line and subject.
     */
    detect(collection: Collection): Problem[] {

        const declarations = collection.cssVariables.filter(declaration => !declaration.name.startsWith(TAILWIND_VARIABLE))
        const problems = [...this.invalidColorVariables(declarations, collection.variableReferences), ...this.unusedVariables(declarations, collection), ...this.unusedThemeBlocks(collection)]
        const order = (problem: Problem): number => PROBLEM_KINDS.indexOf(problem.kind)

        return problems.sort((a, b) => order(a) - order(b) || compare(a.file, b.file) || a.line - b.line || compare(a.subject, b.subject))
    }

    /**
     * Finds the variables nothing refers to.
     *
     * @param {CssVariableDeclaration[]} declarations - The declarations of the app.
     * @param {Collection} collection - What the collectors found.
     *
     * @returns {Problem[]} One problem per declaration of an unused variable.
     */
    private unusedVariables(declarations: CssVariableDeclaration[], collection: Collection): Problem[] {

        const usesAreUnknown = collection.tailwind.status !== 'resolved' && collection.classUsages.length > 0

        if (usesAreUnknown) return []

        const used = new Set(collection.variableReferences.map(reference => reference.name))

        return declarations.filter(declaration => !used.has(declaration.name)).map(declaration => ({
            kind: 'unused-variable' as const,
            subject: declaration.name,
            file: declaration.file,
            line: declaration.line,
            explanation: `${declaration.name} is declared in ${declaration.selector} but never used: no var(${declaration.name}) in the CSS, in a string of a component, or in a Tailwind class in use.`,
        }))
    }

    /**
     * Finds the variables whose value is not a color where the app uses them as one.
     *
     * @param {CssVariableDeclaration[]} declarations - The declarations of the app.
     * @param {VariableReference[]} references - Every `var()` use.
     *
     * @returns {Problem[]} One problem per declaration with a value that is not a color.
     */
    private invalidColorVariables(declarations: CssVariableDeclaration[], references: VariableReference[]): Problem[] {

        const problems: Problem[] = []

        for (const declaration of declarations.filter(candidate => !this.canBeColor(candidate.value))) {

            const asColor = references.filter(reference => reference.name === declaration.name && reference.direct && reference.property !== undefined && isColorProperty(reference.property))

            if (asColor.length === 0) continue

            const places = [...new Set(asColor.map(reference => `${reference.file}:${reference.line}`))].sort()
            const listed = places.slice(0, MAX_LISTED_USES).join(', ')
            const properties = [...new Set(asColor.map(reference => reference.property))].sort().join(', ')

            problems.push({
                kind: 'invalid-color-variable',
                subject: declaration.name,
                file: declaration.file,
                line: declaration.line,
                explanation: `${declaration.name} is \`${declaration.value}\`, which is not a color, but it is used directly as one (${properties}) at ${listed}${places.length > MAX_LISTED_USES ? ` and ${places.length - MAX_LISTED_USES} more` : ''}. A bare triple only works inside a function such as hsl(var(${declaration.name})).`,
            })
        }

        return problems
    }

    /**
     * Finds the theme blocks that nothing activates.
     *
     * @param {Collection} collection - What the collectors found.
     *
     * @returns {Problem[]} One problem per unused theme block.
     */
    private unusedThemeBlocks(collection: Collection): Problem[] {

        return collection.themeBlocks.filter(block => !collection.stringWords.has(block.token)).map(block => ({
            kind: 'unused-theme-block' as const,
            subject: block.selector,
            file: block.file,
            line: block.line,
            explanation: `${block.selector} declares theme variables, but no string in the scanned components is "${block.token}": nothing sets that class or attribute value, so the block never applies. Theme libraries that set it at runtime are not detected.`,
        }))
    }

    /**
     * Tells whether a declared value can be a color, or is not judged.
     * Judged as not a color: plain text without a function that is neither a color literal nor a single keyword, such as `0 0% 3.9%` or `12`.
     *
     * @param {string} value - The declared value.
     *
     * @returns {boolean} False only when the value is certainly not a color.
     */
    private canBeColor(value: string): boolean {

        return value.includes('(') || isColorLiteral(value) || BARE_KEYWORD.test(value.trim())
    }
}

/**
 * Compares two strings by code unit, independent of the locale of the machine.
 *
 * @param {string} a - First string.
 * @param {string} b - Second string.
 *
 * @returns {number} Negative, zero or positive.
 */
function compare(a: string, b: string): number {

    return a < b ? -1 : a > b ? 1 : 0
}
