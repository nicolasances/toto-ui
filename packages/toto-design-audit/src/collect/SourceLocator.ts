import ts from 'typescript'

/** Answers "where is this node" and "what does it say" for one parsed source file. */
export class SourceLocator {

    /**
     * @param {string} file - Path of the file relative to the scanned repo, used in the locations.
     * @param {ts.SourceFile} sourceFile - The parsed file.
     */
    constructor(readonly file: string, private readonly sourceFile: ts.SourceFile) { }

    /**
     * Gives the line a node starts on.
     *
     * @param {ts.Node} node - The node.
     *
     * @returns {number} 1-based line number.
     */
    lineOf(node: ts.Node): number {

        return this.sourceFile.getLineAndCharacterOfPosition(node.getStart(this.sourceFile)).line + 1
    }

    /**
     * Gives the source text of a node, on one line.
     *
     * @param {ts.Node} node - The node.
     *
     * @returns {string} The text with whitespace collapsed.
     */
    textOf(node: ts.Node): string {

        return node.getText(this.sourceFile).replace(/\s+/g, ' ')
    }
}
