import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { SPACING_TOKENS, spacingVar } from '../../src/internal/spacing.js'
import { TokenFiles } from '../../scripts/tokens/TokenFiles.js'

describe('spacing tokens of the layout components', () => {

    it('list exactly the semantic spacing tokens of tokens/semantic.json', () => {
        const semantic = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read().semantic as { spacing: Record<string, unknown> }
        const inFile = Object.keys(semantic.spacing).filter(key => !key.startsWith('$'))

        assert.deepEqual([...SPACING_TOKENS].sort(), inFile.sort())
    })

    it('become a reference to the CSS variable of the token', () => {
        assert.equal(spacingVar('4'), 'var(--tds-spacing-4)')
        assert.equal(spacingVar('0-5'), 'var(--tds-spacing-0-5)')
    })
})
