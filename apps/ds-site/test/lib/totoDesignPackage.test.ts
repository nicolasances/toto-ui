import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { totoDesignVersion } from '../../lib/totoDesignPackage'

describe('totoDesignVersion', () => {

    it('is the version of the toto-design package in the workspace', () => {

        const expected = JSON.parse(readFileSync(join(__dirname, '../../../../packages/toto-design/package.json'), 'utf8')).version

        assert.equal(totoDesignVersion(), expected)
    })
})
