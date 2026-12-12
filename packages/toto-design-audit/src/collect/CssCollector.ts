import postcss, { AtRule, Declaration, Rule } from 'postcss'
import { Collection } from '../model/Collection.js'
import { SourceParseError } from '../model/errors.js'
import { SourceKind } from '../model/inventory.js'
import { collapseWhitespace, readVariableUses } from './cssValueSyntax.js'
import { ClassifiedValue, classifyCustomPropertyValue, classifyDeclaration } from './declarationClassifier.js'

const THEME_CLASS = /^(?::root|html|body)?\.([\w-]+)$/
const THEME_CLASS_NAME = /^(dark|light|[\w-]*theme[\w-]*|[\w-]+-mode|mode-[\w-]+)$/i
const THEME_ATTRIBUTE = /^(?::root|html|body)?\[data-(?:theme|mode|color-scheme)\s*=\s*["']?([\w-]+)["']?\]$/
const BREAKPOINT_FEATURE = /\(\s*((?:min-|max-)?(?:width|height))\s*(:|[<>]=?)\s*([^)]+?)\s*\)/g

/** Reads the visual values of a CSS file. */
export class CssCollector {

    /**
     * Collects values, custom property declarations, `var()` references, theme blocks, breakpoints and `@apply` classes from a CSS file.
     *
     * @param {string} file - Path of the file relative to the scanned repo, used in the locations.
     * @param {string} text - The content of the file.
     *
     * @returns {Collection} What was found.
     *
     * @throws {SourceParseError} When the CSS cannot be parsed.
     */
    collect(file: string, text: string): Collection {

        const collection = new Collection()
        const root = this.parse(file, text)

        root.walkDecls(declaration => this.collectDeclaration(file, declaration, collection))
        root.walkAtRules(atRule => this.collectAtRule(file, atRule, collection))
        root.walkRules(rule => this.collectThemeBlocks(file, rule, collection))

        return collection
    }

    /**
     * Parses the CSS, translating the parser error.
     *
     * @param {string} file - Path of the file, for the error message.
     * @param {string} text - The content of the file.
     *
     * @returns {postcss.Root} The parsed tree.
     */
    private parse(file: string, text: string): postcss.Root {

        try {
            return postcss.parse(text, { from: file })
        }
        catch (error) {
            const parseError = error as { reason?: string; line?: number }

            throw new SourceParseError(`Cannot parse ${file}: ${parseError.reason ?? String(error)}`, parseError.line ?? 1, error)
        }
    }

    /**
     * Collects a declaration: either a custom property or a regular property.
     *
     * @param {string} file - Path of the file.
     * @param {Declaration} declaration - The declaration.
     * @param {Collection} collection - Where to add what is found.
     */
    private collectDeclaration(file: string, declaration: Declaration, collection: Collection): void {

        const line = declaration.source?.start?.line ?? 1

        for (const { name, direct } of readVariableUses(declaration.value)) collection.variableReferences.push({ name, property: declaration.prop.toLowerCase(), direct, file, line })

        if (declaration.prop.startsWith('--')) {
            const value = collapseWhitespace(declaration.value)

            collection.cssVariables.push({ name: declaration.prop, value, selector: this.selectorOf(declaration), file, line })
            this.addObservations(collection, classifyCustomPropertyValue(value), 'css-variable', file, line)

            return
        }

        this.addObservations(collection, classifyDeclaration(declaration.prop, declaration.value), 'css', file, line)
    }

    /**
     * Collects the theme blocks of a rule: rules under a theme selector (`.dark`, `[data-theme="dark"]`) that declare custom properties.
     * The default scopes (`:root`, `html`, `body`) are not theme blocks: they always apply.
     *
     * @param {string} file - Path of the file.
     * @param {Rule} rule - The rule.
     * @param {Collection} collection - Where to add what is found.
     */
    private collectThemeBlocks(file: string, rule: Rule, collection: Collection): void {

        const declaresVariables = rule.nodes?.some(node => node.type === 'decl' && (node as Declaration).prop.startsWith('--'))

        if (!declaresVariables) return

        for (const part of rule.selectors.map(selector => collapseWhitespace(selector))) {

            const className = THEME_CLASS.exec(part)?.[1]
            const token = className && THEME_CLASS_NAME.test(className) ? className : THEME_ATTRIBUTE.exec(part)?.[1]

            if (token) collection.themeBlocks.push({ selector: part, token, file, line: rule.source?.start?.line ?? 1 })
        }
    }

    /**
     * Collects what an at-rule holds: breakpoints of `@media` and classes of `@apply`.
     *
     * @param {string} file - Path of the file.
     * @param {AtRule} atRule - The at-rule.
     * @param {Collection} collection - Where to add what is found.
     */
    private collectAtRule(file: string, atRule: AtRule, collection: Collection): void {

        const line = atRule.source?.start?.line ?? 1

        if (atRule.name === 'media') this.collectBreakpoints(file, atRule.params, line, collection)
        if (atRule.name === 'apply') this.collectAppliedClasses(file, atRule.params, line, collection)
    }

    /**
     * Collects the width and height conditions of a media query.
     *
     * @param {string} file - Path of the file.
     * @param {string} params - The media query.
     * @param {number} line - Line of the at-rule.
     * @param {Collection} collection - Where to add what is found.
     */
    private collectBreakpoints(file: string, params: string, line: number, collection: Collection): void {

        for (const match of params.matchAll(BREAKPOINT_FEATURE)) {

            const separator = match[2] === ':' ? ': ' : ` ${match[2]} `

            collection.observations.push({ kind: 'breakpoint', value: collapseWhitespace(`${match[1]}${separator}${match[3]}`).toLowerCase(), source: 'css', file, line })
        }
    }

    /**
     * Collects the Tailwind classes of an `@apply` rule, to be resolved later.
     *
     * @param {string} file - Path of the file.
     * @param {string} params - The classes, separated by whitespace.
     * @param {number} line - Line of the at-rule.
     * @param {Collection} collection - Where to add what is found.
     */
    private collectAppliedClasses(file: string, params: string, line: number, collection: Collection): void {

        for (const name of params.split(/\s+/).filter(part => part.length > 0 && part !== '!important')) collection.classUsages.push({ name, origin: 'apply', file, line })
    }

    /**
     * Gives the selector of the block holding a declaration, or the at-rule name when it is not in a rule.
     *
     * @param {Declaration} declaration - The declaration.
     *
     * @returns {string} The selector with whitespace collapsed.
     */
    private selectorOf(declaration: Declaration): string {

        const parent = declaration.parent

        if (parent?.type === 'rule') return collapseWhitespace((parent as Rule).selector)
        if (parent?.type === 'atrule') return `@${(parent as AtRule).name}`

        return ''
    }

    /**
     * Adds classified values as observations.
     *
     * @param {Collection} collection - Where to add them.
     * @param {ClassifiedValue[]} values - The values.
     * @param {SourceKind} source - How the values were written.
     * @param {string} file - Path of the file.
     * @param {number} line - Line of the declaration.
     */
    private addObservations(collection: Collection, values: ClassifiedValue[], source: SourceKind, file: string, line: number): void {

        for (const { kind, value } of values) collection.observations.push({ kind, value, source, file, line })
    }
}
