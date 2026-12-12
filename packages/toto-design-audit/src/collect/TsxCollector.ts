import ts from 'typescript'
import { Collection } from '../model/Collection.js'
import { SourceParseError } from '../model/errors.js'
import { ClassNameReader } from './ClassNameReader.js'
import { ComponentReader } from './ComponentReader.js'
import { InlineStyleReader } from './InlineStyleReader.js'
import { LiteralTextReader } from './LiteralTextReader.js'
import { SourceLocator } from './SourceLocator.js'

/** Reads the visual values, raw class names, component definitions and imports of a TSX or JSX file. */
export class TsxCollector {

    /**
     * Collects inline style values, raw class names, the words of string literals and the `var()` references in them from a TSX or JSX file.
     *
     * @param {string} file - Path of the file relative to the scanned repo, used in the locations. Its extension tells TSX from JSX.
     * @param {string} text - The content of the file.
     *
     * @returns {Collection} What was found.
     *
     * @throws {SourceParseError} When the file has syntax errors.
     */
    collect(file: string, text: string): Collection {

        const collection = new Collection()
        const sourceFile = this.parse(file, text)
        const locator = new SourceLocator(file, sourceFile)
        const inlineStyles = new InlineStyleReader(locator, collection)
        const classNames = new ClassNameReader(locator, collection)
        const literals = new LiteralTextReader(locator, collection)

        new ComponentReader(locator, collection).read(sourceFile)

        const visit = (node: ts.Node): void => {

            if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && node.name.text === 'style') inlineStyles.read(node)
            if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && node.name.text === 'className') classNames.readAttribute(node)

            if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) literals.read(node)

            if (ts.isCallExpression(node)) {
                const origin = classNames.classFunctionOf(node)

                if (origin) classNames.readCall(node, origin)
            }

            ts.forEachChild(node, visit)
        }

        visit(sourceFile)

        return collection
    }

    /**
     * Parses the file, translating syntax errors.
     *
     * @param {string} file - Path of the file, used to choose TSX or JSX.
     * @param {string} text - The content of the file.
     *
     * @returns {ts.SourceFile} The parsed file.
     *
     * @throws {SourceParseError} When the file has syntax errors.
     */
    private parse(file: string, text: string): ts.SourceFile {

        const syntaxErrors = ts.transpileModule(text, { fileName: file, reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, allowJs: true } }).diagnostics ?? []

        if (syntaxErrors.length > 0) {
            const first = syntaxErrors[0]
            const line = first.file && first.start !== undefined ? first.file.getLineAndCharacterOfPosition(first.start).line + 1 : 1

            throw new SourceParseError(`Cannot parse ${file}: ${ts.flattenDiagnosticMessageText(first.messageText, ' ')}`, line)
        }

        return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('.jsx') ? ts.ScriptKind.JSX : ts.ScriptKind.TSX)
    }
}
