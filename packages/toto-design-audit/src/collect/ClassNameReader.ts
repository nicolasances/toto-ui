import ts from 'typescript'
import { Collection } from '../model/Collection.js'
import { ClassOrigin } from '../model/inventory.js'
import { SourceLocator } from './SourceLocator.js'

const RUNTIME_CLASS = 'Class name built at runtime'
const CLASS_FUNCTIONS = ['cn', 'clsx', 'cva']
const IGNORED_WORDS = ['undefined', 'null', 'false', 'true']

/** Reads raw class names from `className` props and from `cn()` / `clsx()` / `cva()` calls. Does not resolve them. */
export class ClassNameReader {

    /**
     * @param {SourceLocator} locator - Locates nodes in the file being read.
     * @param {Collection} collection - Where to add what is found.
     */
    constructor(private readonly locator: SourceLocator, private readonly collection: Collection) { }

    /**
     * Tells which class function a call is, if any.
     *
     * @param {ts.CallExpression} call - The call.
     *
     * @returns {ClassOrigin | undefined} `cn`, `clsx` or `cva`, or undefined for any other call.
     */
    classFunctionOf(call: ts.CallExpression): ClassOrigin | undefined {

        return ts.isIdentifier(call.expression) && CLASS_FUNCTIONS.includes(call.expression.text) ? call.expression.text as ClassOrigin : undefined
    }

    /**
     * Reads a `className` attribute.
     *
     * @param {ts.JsxAttribute} attribute - The attribute.
     */
    readAttribute(attribute: ts.JsxAttribute): void {

        const initializer = attribute.initializer

        if (!initializer) return

        if (ts.isStringLiteral(initializer)) this.addClasses(initializer.text, 'className', initializer)
        else if (ts.isJsxExpression(initializer) && initializer.expression) this.readExpression(initializer.expression, 'className')
    }

    /**
     * Reads the arguments of a `cn()`, `clsx()` or `cva()` call.
     * For `cva(base, config)` the config is read too: variant and compound variant classes, never the variant names.
     *
     * @param {ts.CallExpression} call - The call.
     * @param {ClassOrigin} origin - Which function it is.
     */
    readCall(call: ts.CallExpression, origin: ClassOrigin): void {

        const [first, second] = call.arguments

        if (origin !== 'cva') {
            for (const argument of call.arguments) this.readExpression(argument, origin)

            return
        }

        if (first) this.readExpression(first, origin)
        if (second && ts.isObjectLiteralExpression(second)) this.readCvaConfig(second)
        else if (second) this.addUnresolved(second)
    }

    /**
     * Reads the `variants` and `compoundVariants` of a cva config.
     *
     * @param {ts.ObjectLiteralExpression} config - The config object.
     */
    private readCvaConfig(config: ts.ObjectLiteralExpression): void {

        for (const property of config.properties) {

            if (!ts.isPropertyAssignment(property)) continue

            const key = ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ? property.name.text : undefined

            if (key === 'variants') this.readVariants(property.initializer)
            if (key === 'compoundVariants') this.readCompoundVariants(property.initializer)
        }
    }

    /**
     * Reads the classes of every option of every variant group.
     *
     * @param {ts.Expression} variants - The value of `variants`.
     */
    private readVariants(variants: ts.Expression): void {

        if (!ts.isObjectLiteralExpression(variants)) return this.addUnresolved(variants)

        for (const group of variants.properties) {

            if (!ts.isPropertyAssignment(group) || !ts.isObjectLiteralExpression(group.initializer)) continue

            for (const option of group.initializer.properties) if (ts.isPropertyAssignment(option)) this.readExpression(option.initializer, 'cva')
        }
    }

    /**
     * Reads the `class` / `className` of every compound variant.
     *
     * @param {ts.Expression} compoundVariants - The value of `compoundVariants`.
     */
    private readCompoundVariants(compoundVariants: ts.Expression): void {

        if (!ts.isArrayLiteralExpression(compoundVariants)) return this.addUnresolved(compoundVariants)

        for (const compound of compoundVariants.elements) {

            if (!ts.isObjectLiteralExpression(compound)) continue

            for (const property of compound.properties) if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && (property.name.text === 'class' || property.name.text === 'className')) this.readExpression(property.initializer, 'cva')
        }
    }

    /**
     * Reads the class names an expression can hold.
     *
     * Rules:
     * - Strings and templates without substitutions give their classes.
     * - Conditionals give both branches, `a && b` gives `b`, `a || b` and `a ?? b` give both.
     * - Arrays give their elements, objects give their keys.
     * - Nested `cn()` / `clsx()` / `cva()` calls are skipped: they are read on their own.
     * - `undefined`, `null`, `true` and `false` give nothing.
     * - Anything else is listed as unresolved.
     *
     * @param {ts.Expression} expression - The expression.
     * @param {ClassOrigin} origin - How the classes reached the code.
     */
    private readExpression(expression: ts.Expression, origin: ClassOrigin): void {

        if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isNonNullExpression(expression)) return this.readExpression(expression.expression, origin)
        if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return this.addClasses(expression.text, origin, expression)
        if (ts.isConditionalExpression(expression)) return this.readEach([expression.whenTrue, expression.whenFalse], origin)
        if (ts.isArrayLiteralExpression(expression)) return this.readEach([...expression.elements], origin)
        if (ts.isObjectLiteralExpression(expression)) return this.readObject(expression, origin)
        if (ts.isBinaryExpression(expression)) return this.readBinary(expression, origin)
        if (ts.isCallExpression(expression) && this.classFunctionOf(expression)) return
        if (this.isIgnorable(expression)) return

        this.addUnresolved(expression)
    }

    /**
     * Reads several expressions.
     *
     * @param {ts.Expression[]} expressions - The expressions.
     * @param {ClassOrigin} origin - How the classes reached the code.
     */
    private readEach(expressions: ts.Expression[], origin: ClassOrigin): void {

        for (const expression of expressions) this.readExpression(expression, origin)
    }

    /**
     * Reads a logical expression: `a && b` only holds classes in `b`.
     *
     * @param {ts.BinaryExpression} expression - The expression.
     * @param {ClassOrigin} origin - How the classes reached the code.
     */
    private readBinary(expression: ts.BinaryExpression, origin: ClassOrigin): void {

        const operator = expression.operatorToken.kind

        if (operator === ts.SyntaxKind.AmpersandAmpersandToken) return this.readExpression(expression.right, origin)
        if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken) return this.readEach([expression.left, expression.right], origin)

        this.addUnresolved(expression)
    }

    /**
     * Reads the keys of an object, as `clsx({ 'a b': condition })` does.
     *
     * @param {ts.ObjectLiteralExpression} object - The object.
     * @param {ClassOrigin} origin - How the classes reached the code.
     */
    private readObject(object: ts.ObjectLiteralExpression, origin: ClassOrigin): void {

        for (const property of object.properties) {

            const hasLiteralKey = (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))

            if (hasLiteralKey) this.addClasses((property.name as ts.Identifier | ts.StringLiteral).text, origin, property)
            else this.addUnresolved(property)
        }
    }

    /**
     * Tells whether an expression is a placeholder that holds no class: `undefined`, `null`, `true`, `false`.
     *
     * @param {ts.Expression} expression - The expression.
     *
     * @returns {boolean} True for a placeholder.
     */
    private isIgnorable(expression: ts.Expression): boolean {

        return IGNORED_WORDS.includes(expression.getText()) || expression.kind === ts.SyntaxKind.NullKeyword || expression.kind === ts.SyntaxKind.TrueKeyword || expression.kind === ts.SyntaxKind.FalseKeyword
    }

    /**
     * Adds every class of a whitespace separated string.
     *
     * @param {string} text - The classes.
     * @param {ClassOrigin} origin - How they reached the code.
     * @param {ts.Node} node - The node holding them, for the line.
     */
    private addClasses(text: string, origin: ClassOrigin, node: ts.Node): void {

        for (const name of text.split(/\s+/).filter(part => part.length > 0)) this.collection.classUsages.push({ name, origin, file: this.locator.file, line: this.locator.lineOf(node) })
    }

    /**
     * Lists something that could not be read.
     *
     * @param {ts.Node} node - The node that could not be read.
     */
    private addUnresolved(node: ts.Node): void {

        this.collection.unresolved.push({ file: this.locator.file, line: this.locator.lineOf(node), reason: RUNTIME_CLASS, snippet: this.locator.textOf(node) })
    }
}
