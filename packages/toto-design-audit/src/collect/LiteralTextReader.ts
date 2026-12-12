import ts from 'typescript'
import { Collection } from '../model/Collection.js'
import { readVariableUses, toKebabCase } from './cssValueSyntax.js'
import { SourceLocator } from './SourceLocator.js'

const MAX_WORD_LENGTH = 60

/** Reads the text of string literals: the words the code can set (class names, theme names) and the CSS variables it refers to. */
export class LiteralTextReader {

    /**
     * @param {SourceLocator} locator - Locates nodes in the file being read.
     * @param {Collection} collection - Where to add what is found.
     */
    constructor(private readonly locator: SourceLocator, private readonly collection: Collection) { }

    /**
     * Reads a string literal.
     *
     * Rules:
     * - Every whitespace separated word is recorded, so the audit can tell whether the code ever sets, say, the class `dark`.
     * - Every `var(--name)` is recorded as a reference. When the literal is the value of an object property (`style={{ color: 'var(--x)' }}`), that property is the CSS property.
     *
     * @param {ts.StringLiteral | ts.NoSubstitutionTemplateLiteral} literal - The literal.
     */
    read(literal: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral): void {

        for (const word of literal.text.split(/\s+/)) if (word.length > 0 && word.length <= MAX_WORD_LENGTH) this.collection.stringWords.add(word)

        const property = this.propertyOf(literal)

        for (const { name, direct } of readVariableUses(literal.text)) this.collection.variableReferences.push({ name, ...(property && { property }), direct, file: this.locator.file, line: this.locator.lineOf(literal) })
    }

    /**
     * Gives the CSS property a literal is the value of, when it is the value of an object property.
     *
     * @param {ts.Node} literal - The literal.
     *
     * @returns {string | undefined} The property in kebab-case, or undefined when the literal is not a property value.
     */
    private propertyOf(literal: ts.Node): string | undefined {

        const parent = literal.parent

        if (!parent || !ts.isPropertyAssignment(parent) || parent.initializer !== literal) return undefined
        if (!ts.isIdentifier(parent.name) && !ts.isStringLiteral(parent.name)) return undefined

        return toKebabCase(parent.name.text)
    }
}
