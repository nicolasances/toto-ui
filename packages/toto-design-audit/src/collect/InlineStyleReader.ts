import ts from 'typescript'
import { Collection } from '../model/Collection.js'
import { toKebabCase } from './cssValueSyntax.js'
import { classifyDeclaration, isTrackedProperty } from './declarationClassifier.js'
import { SourceLocator } from './SourceLocator.js'

const UNITLESS_PROPERTIES = ['opacity', 'z-index', 'font-weight', 'line-height']
const RUNTIME_VALUE = 'Inline style value built at runtime'

/** Reads the values of `style={{ ... }}` props. */
export class InlineStyleReader {

    /**
     * @param {SourceLocator} locator - Locates nodes in the file being read.
     * @param {Collection} collection - Where to add what is found.
     */
    constructor(private readonly locator: SourceLocator, private readonly collection: Collection) { }

    /**
     * Reads a `style` attribute.
     *
     * Rules:
     * - Literal values (strings, numbers, templates without substitutions) are collected. A number gets `px`, except for unitless properties.
     * - A value built at runtime, a spread, or a style that is not an object literal is listed as unresolved. Only values of tracked properties are listed.
     *
     * @param {ts.JsxAttribute} attribute - The `style` attribute.
     */
    read(attribute: ts.JsxAttribute): void {

        const expression = attribute.initializer && ts.isJsxExpression(attribute.initializer) ? attribute.initializer.expression : undefined

        if (!expression) return

        if (!ts.isObjectLiteralExpression(expression)) {
            this.addUnresolved(expression, 'Inline style is not an object literal')

            return
        }

        for (const property of expression.properties) this.readProperty(property)
    }

    /**
     * Reads one property of a style object.
     *
     * @param {ts.ObjectLiteralElementLike} property - The property.
     */
    private readProperty(property: ts.ObjectLiteralElementLike): void {

        if (ts.isSpreadAssignment(property)) {
            this.addUnresolved(property, 'Inline style spread built at runtime')

            return
        }

        if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) return

        const name = this.cssPropertyOf(property.name)

        if (name === undefined) {
            this.addUnresolved(property, 'Inline style property built at runtime')

            return
        }

        if (!isTrackedProperty(name)) return

        const value = ts.isPropertyAssignment(property) ? this.literalValueOf(property.initializer, name) : undefined

        if (value === undefined) {
            this.addUnresolved(property, RUNTIME_VALUE)

            return
        }

        for (const classified of classifyDeclaration(name, value)) this.collection.observations.push({ ...classified, source: 'inline-style', file: this.locator.file, line: this.locator.lineOf(property) })
    }

    /**
     * Gives the CSS property name (kebab-case) of a style object key.
     *
     * @param {ts.PropertyName} name - The key.
     *
     * @returns {string | undefined} The property, or undefined when the key is computed.
     */
    private cssPropertyOf(name: ts.PropertyName): string | undefined {

        if (!ts.isIdentifier(name) && !ts.isStringLiteral(name)) return undefined

        return toKebabCase(name.text)
    }

    /**
     * Gives the value of a literal, as CSS would read it.
     *
     * @param {ts.Expression} expression - The value expression.
     * @param {string} property - The CSS property, to decide whether a number gets a unit.
     *
     * @returns {string | undefined} The value, or undefined when it is not a literal.
     */
    private literalValueOf(expression: ts.Expression, property: string): string | undefined {

        if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return expression.text

        const isNegative = ts.isPrefixUnaryExpression(expression) && expression.operator === ts.SyntaxKind.MinusToken
        const number = isNegative ? (expression as ts.PrefixUnaryExpression).operand : expression

        if (!ts.isNumericLiteral(number)) return undefined

        const text = `${isNegative ? '-' : ''}${number.text}`

        return UNITLESS_PROPERTIES.includes(property) || Number(number.text) === 0 ? text : `${text}px`
    }

    /**
     * Lists something that could not be read.
     *
     * @param {ts.Node} node - The node that could not be read.
     * @param {string} reason - Why.
     */
    private addUnresolved(node: ts.Node, reason: string): void {

        this.collection.unresolved.push({ file: this.locator.file, line: this.locator.lineOf(node), reason, snippet: this.locator.textOf(node) })
    }
}
