import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BrokenReferenceError } from '../tokens/errors.js'
import { TokenSet } from '../tokens/model.js'

const TOKEN_CALL = /token\(([^)]+)\)/g

/**
 * Collects the CSS of the components and resolves token() calls in it.
 *
 * Media queries cannot use var(), so a component writes `@media (min-width: token(breakpoint.lg))` and the build puts in
 * the value of the semantic token. That keeps raw values out of component CSS.
 */
export class ComponentStyles {

    /**
     * Reads every .css file under a folder, in path order.
     *
     * @param {string} folder - The folder with the component sources, e.g. src/components.
     *
     * @returns {string} The files joined into one stylesheet.
     */
    readAll(folder: string): string {

        const files = (readdirSync(folder, { recursive: true }) as string[]).filter(file => file.endsWith('.css')).sort()

        return files.map(file => readFileSync(join(folder, file), 'utf8')).join('\n')
    }

    /**
     * Replaces each token(name) with the resolved value of that semantic token.
     *
     * @param {string} css - The component CSS.
     * @param {TokenSet} set - The resolved tokens.
     *
     * @returns {string} The CSS with every token() call replaced.
     *
     * @throws {BrokenReferenceError} When a token() call names a semantic token that does not exist.
     */
    resolveTokens(css: string, set: TokenSet): string {

        return css.replace(TOKEN_CALL, (_call, name: string) => {

            const token = set.semantic.find(candidate => candidate.name === name.trim())

            if (!token) throw new BrokenReferenceError(`Component CSS uses token(${name}), but there is no semantic token ${name}.`)

            return token.value
        })
    }
}
