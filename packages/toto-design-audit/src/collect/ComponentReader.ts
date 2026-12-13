import ts from 'typescript'
import { Collection, ComponentDefinition } from '../model/Collection.js'
import { SourceLocator } from './SourceLocator.js'

const WRAPPERS = ['forwardRef', 'memo']

/** Finds the React components defined in a source file, how they are exported, and what the file imports. */
export class ComponentReader {

    /**
     * @param {SourceLocator} locator - Locates nodes in the file.
     * @param {Collection} collection - Where the definitions and imports are added.
     */
    constructor(private readonly locator: SourceLocator, private readonly collection: Collection) { }

    /**
     * Reads the top-level statements of the file.
     *
     * Rules:
     * - A component is a function, arrow function, class, `forwardRef(...)` or `memo(...)` with a capitalized name whose body renders JSX.
     * - Exports are read from `export` modifiers, `export default Name` and `export { A, B as C }`. Re-exports from other modules are not followed.
     * - Type-only imports are left out.
     *
     * @param {ts.SourceFile} sourceFile - The parsed file.
     */
    read(sourceFile: ts.SourceFile): void {

        const definitions = new Map<string, ComponentDefinition>()

        for (const statement of sourceFile.statements) {

            if (ts.isImportDeclaration(statement)) this.readImport(statement)

            for (const { name, node } of this.componentsOf(statement)) definitions.set(name, { name, file: this.locator.file, line: this.locator.lineOf(node), exportedAs: this.exportNamesOf(statement, name) })
        }

        for (const statement of sourceFile.statements) this.addLateExports(statement, definitions)

        this.collection.componentDefinitions.push(...definitions.values())
    }

    /**
     * Gives the components a statement declares.
     *
     * @param {ts.Statement} statement - A top-level statement.
     *
     * @returns {{ name: string; node: ts.Node }[]} The components, with the node to take the line from.
     */
    private componentsOf(statement: ts.Statement): { name: string; node: ts.Node }[] {

        if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name && isComponentName(statement.name.text) && containsJsx(statement)) return [{ name: statement.name.text, node: statement }]

        if (!ts.isVariableStatement(statement)) return []

        return statement.declarationList.declarations
            .filter(declaration => ts.isIdentifier(declaration.name) && isComponentName(declaration.name.text) && declaration.initializer !== undefined && isComponentValue(declaration.initializer))
            .map(declaration => ({ name: (declaration.name as ts.Identifier).text, node: declaration }))
    }

    /**
     * Gives the export names a declaration has through its own modifiers.
     *
     * @param {ts.Statement} statement - The declaring statement.
     * @param {string} name - The component name.
     *
     * @returns {string[]} `[name]`, `['default']` or nothing.
     */
    private exportNamesOf(statement: ts.Statement, name: string): string[] {

        const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) ?? [] : []
        const exported = modifiers.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)
        const isDefault = modifiers.some(modifier => modifier.kind === ts.SyntaxKind.DefaultKeyword)

        if (!exported) return []

        return [isDefault ? 'default' : name]
    }

    /**
     * Adds the exports declared apart from the component: `export default Name` and `export { A, B as C }`.
     *
     * @param {ts.Statement} statement - A top-level statement.
     * @param {Map<string, ComponentDefinition>} definitions - The components of the file by name.
     */
    private addLateExports(statement: ts.Statement, definitions: Map<string, ComponentDefinition>): void {

        if (ts.isExportAssignment(statement) && ts.isIdentifier(statement.expression)) definitions.get(statement.expression.text)?.exportedAs.push('default')

        if (!ts.isExportDeclaration(statement) || statement.moduleSpecifier || !statement.exportClause || !ts.isNamedExports(statement.exportClause)) return

        for (const element of statement.exportClause.elements) definitions.get((element.propertyName ?? element.name).text)?.exportedAs.push(element.name.text)
    }

    /**
     * Records an import declaration.
     *
     * @param {ts.ImportDeclaration} declaration - The declaration.
     */
    private readImport(declaration: ts.ImportDeclaration): void {

        if (!ts.isStringLiteral(declaration.moduleSpecifier)) return

        const clause = declaration.importClause

        if (clause?.isTypeOnly) return

        const names: string[] = []

        if (clause?.name) names.push('default')
        if (clause?.namedBindings && ts.isNamespaceImport(clause.namedBindings)) names.push('*')
        if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) names.push(...clause.namedBindings.elements.filter(element => !element.isTypeOnly).map(element => (element.propertyName ?? element.name).text))

        if (clause && names.length === 0) return

        this.collection.moduleImports.push({ file: this.locator.file, line: this.locator.lineOf(declaration), specifier: declaration.moduleSpecifier.text, names })
    }
}

/**
 * Tells whether a name looks like a component: capitalized, with at least one lowercase letter (so `LIMIT` is not).
 *
 * @param {string} name - The identifier.
 *
 * @returns {boolean} True for a component-like name.
 */
function isComponentName(name: string): boolean {

    return /^[A-Z]/.test(name) && /[a-z]/.test(name)
}

/**
 * Tells whether an initializer is a component: a function that renders JSX, possibly wrapped in `forwardRef` or `memo`.
 *
 * @param {ts.Expression} expression - The initializer.
 *
 * @returns {boolean} True for a component.
 */
function isComponentValue(expression: ts.Expression): boolean {

    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) return isComponentValue(expression.expression)
    if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression)) return containsJsx(expression)
    if (!ts.isCallExpression(expression) || expression.arguments.length === 0) return false

    const callee = ts.isPropertyAccessExpression(expression.expression) ? expression.expression.name.text : ts.isIdentifier(expression.expression) ? expression.expression.text : ''

    return WRAPPERS.includes(callee) && isComponentValue(expression.arguments[0])
}

/**
 * Tells whether a node renders JSX anywhere inside it.
 *
 * @param {ts.Node} node - The node.
 *
 * @returns {boolean} True when it contains a JSX element or fragment.
 */
function containsJsx(node: ts.Node): boolean {

    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) return true

    return ts.forEachChild(node, child => containsJsx(child) || undefined) ?? false
}
