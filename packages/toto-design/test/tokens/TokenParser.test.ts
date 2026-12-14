import assert from 'node:assert/strict'
import { TokenParser } from '../../scripts/tokens/TokenParser.js'
import { MalformedTokenError, UnknownTypeError } from '../../scripts/tokens/errors.js'

describe('TokenParser', () => {

    it('flattens nested groups into tokens with a dotted name', () => {
        const tree = { color: { cyan: { 800: { $type: 'color', $value: '#006064' } } } }

        const tokens = new TokenParser().parse(tree, 'primitive')

        assert.equal(tokens.length, 1)
        assert.equal(tokens[0].name, 'color.cyan.800')
        assert.deepEqual(tokens[0].path, ['color', 'cyan', '800'])
        assert.equal(tokens[0].layer, 'primitive')
        assert.equal(tokens[0].value, '#006064')
    })

    it('inherits $type from the enclosing group', () => {
        const tree = { color: { $type: 'color', white: { $value: '#ffffff' } } }

        const tokens = new TokenParser().parse(tree, 'primitive')

        assert.equal(tokens[0].type, 'color')
    })

    it('ignores $description and other $-prefixed metadata on groups', () => {
        const tree = { color: { $description: 'Colors', white: { $type: 'color', $value: '#ffffff' } } }

        assert.equal(new TokenParser().parse(tree, 'primitive').length, 1)
    })

    it('fails naming the token when its $type is unknown', () => {
        const tree = { motion: { easing: { $type: 'cubicBezier', $value: '0.4, 0, 0.2, 1' } } }

        assert.throws(() => new TokenParser().parse(tree, 'primitive'), (error: Error) => error instanceof UnknownTypeError && error.message.includes('motion.easing') && error.message.includes('cubicBezier'))
    })

    it('fails naming the token when it has no $type', () => {
        const tree = { color: { white: { $value: '#ffffff' } } }

        assert.throws(() => new TokenParser().parse(tree, 'primitive'), (error: Error) => error instanceof MalformedTokenError && error.message.includes('color.white'))
    })
})
