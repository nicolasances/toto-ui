import { fileURLToPath } from 'node:url'
import { ComponentStyles } from './styles/ComponentStyles.js'
import { CssWriter } from './tokens/CssWriter.js'
import { TailwindPreset } from './tokens/TailwindPreset.js'
import { TokenCatalog } from './tokens/TokenCatalog.js'
import { TokenError } from './tokens/errors.js'
import { TokenFiles } from './tokens/TokenFiles.js'
import { TokenSetBuilder } from './tokens/TokenSetBuilder.js'

/**
 * Builds styles.css (tokens, then the CSS of the components), the Tailwind preset, the token catalog and the token JSON copy in dist/ from tokens/*.json.
 * Fails the build, with the offending token in the message, when a token rule is broken.
 */
function main(): void {

    const files = new TokenFiles(fileURLToPath(new URL('..', import.meta.url)))

    try {
        const sources = files.read()
        const set = new TokenSetBuilder().build(sources.primitives, sources.semantic)

        const componentStyles = new ComponentStyles()
        const componentCss = componentStyles.resolveTokens(componentStyles.readAll(fileURLToPath(new URL('../src/components', import.meta.url))), set)

        files.writeOutputs(`${new CssWriter().write(set)}\n${componentCss}`, new TailwindPreset().toSource(set), new TokenCatalog().build(set))
    }
    catch (error) {
        if (!(error instanceof TokenError)) throw error

        console.error(`Token build failed: ${error.message}`)
        process.exit(1)
    }
}

main()
