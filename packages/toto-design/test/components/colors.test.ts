import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { TEXT_COLOR_TOKENS, textColorVar } from '../../src/internal/colors.js'
import { TokenFiles } from '../../scripts/tokens/TokenFiles.js'

describe('text color tokens of the components', () => {

    it('list exactly the semantic text colors of tokens/semantic.json', () => {
        const semantic = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read().semantic as { color: { text: Record<string, unknown> } }
        const inFile = Object.keys(semantic.color.text).filter(key => !key.startsWith('$'))

        assert.deepEqual([...TEXT_COLOR_TOKENS].sort(), inFile.sort())
    })

    it('become a reference to the CSS variable of the token', () => {
        assert.equal(textColorVar('highlight'), 'var(--tds-color-text-highlight)')
    })
})
