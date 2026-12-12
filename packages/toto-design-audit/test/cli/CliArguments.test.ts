import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { parseCliArguments } from '../../src/cli/CliArguments.js'
import { UsageError } from '../../src/model/errors.js'

describe('parseCliArguments', () => {

    it('reads the path and defaults the output folder to ./toto-design-audit', () => {
        assert.deepEqual(parseCliArguments(['../tome']), { path: '../tome', outputFolder: resolve('toto-design-audit') })
    })

    it('reads --out with a separate value or with =', () => {
        assert.equal(parseCliArguments(['../tome', '--out', 'results']).outputFolder, resolve('results'))
        assert.equal(parseCliArguments(['--out=results', '../tome']).outputFolder, resolve('results'))
    })

    it('throws a UsageError when the path is missing, --out has no value or an option is unknown', () => {
        assert.throws(() => parseCliArguments([]), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--out']), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--nope']), UsageError)
        assert.throws(() => parseCliArguments(['a', 'b']), UsageError)
    })
})
