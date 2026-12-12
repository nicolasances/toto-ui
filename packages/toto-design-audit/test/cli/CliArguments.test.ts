import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { parseCliArguments } from '../../src/cli/CliArguments.js'
import { UsageError } from '../../src/model/errors.js'

describe('parseCliArguments', () => {

    it('reads the path and defaults the output folder to ./toto-design-audit', () => {
        assert.deepEqual(parseCliArguments(['../tome']), { path: '../tome', outputFolder: resolve('toto-design-audit'), colorThreshold: 3 })
    })

    it('reads --out with a separate value or with =', () => {
        assert.equal(parseCliArguments(['../tome', '--out', 'results']).outputFolder, resolve('results'))
        assert.equal(parseCliArguments(['--out=results', '../tome']).outputFolder, resolve('results'))
    })

    it('reads --color-threshold with a separate value or with =, and defaults to 3', () => {
        assert.equal(parseCliArguments(['../tome']).colorThreshold, 3)
        assert.equal(parseCliArguments(['../tome', '--color-threshold', '5']).colorThreshold, 5)
        assert.equal(parseCliArguments(['--color-threshold=1.5', '../tome']).colorThreshold, 1.5)
        assert.equal(parseCliArguments(['../tome', '--color-threshold', '0']).colorThreshold, 0)
    })

    it('throws a UsageError when --color-threshold is missing its value, not a number or negative', () => {
        assert.throws(() => parseCliArguments(['../tome', '--color-threshold']), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--color-threshold', 'abc']), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--color-threshold=-1']), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--color-threshold=']), UsageError)
    })

    it('throws a UsageError when the path is missing, --out has no value or an option is unknown', () => {
        assert.throws(() => parseCliArguments([]), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--out']), UsageError)
        assert.throws(() => parseCliArguments(['../tome', '--nope']), UsageError)
        assert.throws(() => parseCliArguments(['a', 'b']), UsageError)
    })
})
