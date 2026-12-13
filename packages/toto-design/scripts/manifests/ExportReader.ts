import ts from 'typescript'

/**
 * Reads which components a package entry file exports.
 */
export class ExportReader {

    /**
     * Lists the value exports of an entry file written as `export { A, B } from '...'`. Type exports are not components and are skipped.
     *
     * @param {string} source - The source of src/index.ts.
     *
     * @returns {string[]} The exported names, in file order.
     */
    read(source: string): string[] {

        const file = ts.createSourceFile('index.ts', source, ts.ScriptTarget.Latest)
        const names: string[] = []

        for (const statement of file.statements) {

            if (!ts.isExportDeclaration(statement) || statement.isTypeOnly) continue
            if (!statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue

            for (const element of statement.exportClause.elements) {
                if (!element.isTypeOnly) names.push(element.name.text)
            }
        }

        return names
    }
}
