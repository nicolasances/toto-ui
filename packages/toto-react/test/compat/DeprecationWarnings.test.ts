import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'mocha'
import { DeprecationWarnings } from '../../src/compat/DeprecationWarnings'

describe('DeprecationWarnings', () => {

    const originalWarn = console.warn
    const originalEnv = process.env.NODE_ENV
    let logged: string[]

    beforeEach(() => {
        logged = []
        console.warn = (message: string) => { logged.push(message) }
    })

    afterEach(() => {
        console.warn = originalWarn
        process.env.NODE_ENV = originalEnv
    })

    it('names the deprecated export and its replacement', () => {
        process.env.NODE_ENV = 'development'

        new DeprecationWarnings().warn('RoundButton', 'Button')

        assert.equal(logged[0], 'toto-react: RoundButton is deprecated, use Button from toto-design. See its migration table.')
    })

    it('warns only once per export', () => {
        process.env.NODE_ENV = 'development'
        const warnings = new DeprecationWarnings()

        warnings.warn('RoundButton', 'Button')
        warnings.warn('RoundButton', 'Button')
        warnings.warn('RoundButton', 'Button')

        assert.equal(logged.length, 1)
    })

    it('warns once for each different export', () => {
        process.env.NODE_ENV = 'development'
        const warnings = new DeprecationWarnings()

        warnings.warn('RoundButton', 'Button')
        warnings.warn('TotoList', 'List and ListItem')

        assert.equal(logged.length, 2)
    })

    it('does not warn in production', () => {
        process.env.NODE_ENV = 'production'

        new DeprecationWarnings().warn('RoundButton', 'Button')

        assert.equal(logged.length, 0)
    })
})
