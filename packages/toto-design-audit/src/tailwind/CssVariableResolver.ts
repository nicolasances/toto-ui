import { CssVariableDeclaration } from '../model/Collection.js'

const VARIABLE_REFERENCE = /var\(\s*(--[\w-]+)\s*(?:,((?:[^()]|\([^()]*\))*))?\)/g
const MAX_DEPTH = 10
const ROOT_SELECTOR = ':root'

/** Replaces `var(--name)` references with the value the app declares for the variable. */
export class CssVariableResolver {

    private readonly declared = new Map<string, string>()

    /**
     * @param {CssVariableDeclaration[]} declarations - The custom properties declared in the CSS of the app. A declaration in `:root` wins over any other selector.
     */
    constructor(declarations: CssVariableDeclaration[]) {

        for (const declaration of declarations.filter(candidate => candidate.selector !== ROOT_SELECTOR)) if (!this.declared.has(declaration.name)) this.declared.set(declaration.name, declaration.value)
        for (const declaration of declarations.filter(candidate => candidate.selector === ROOT_SELECTOR)) this.declared.set(declaration.name, declaration.value)
    }

    /**
     * Resolves every `var()` in a value.
     *
     * Rules:
     * - A local declaration (from the same CSS rule) wins over the ones of the app.
     * - A variable declared nowhere is replaced by its fallback when it has one, and kept as written otherwise.
     * - Variables that refer to each other stop after a few levels and stay as written.
     *
     * @param {string} value - The CSS value.
     * @param {Map<string, string>} local - Custom properties declared next to the value.
     *
     * @returns {string} The value with the references resolved as far as possible.
     */
    resolve(value: string, local: Map<string, string> = new Map()): string {

        let resolved = value

        for (let depth = 0; depth < MAX_DEPTH && resolved.includes('var('); depth++) {

            const next = resolved.replace(VARIABLE_REFERENCE, (reference, name: string, fallback: string | undefined) => local.get(name) ?? this.declared.get(name) ?? fallback?.trim() ?? reference)

            if (next === resolved) break

            resolved = next
        }

        return resolved
    }
}
