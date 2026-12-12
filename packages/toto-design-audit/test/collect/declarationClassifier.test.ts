import assert from 'node:assert/strict'
import { classifyCustomPropertyValue, classifyDeclaration } from '../../src/collect/declarationClassifier.js'

describe('classifyDeclaration', () => {

    it('classifies a color property and lowercases the hex value', () => {
        assert.deepEqual(classifyDeclaration('background-color', '#00ACC1'), [{ kind: 'color', value: '#00acc1' }])
    })

    it('splits a spacing shorthand into one value per side', () => {
        assert.deepEqual(classifyDeclaration('padding', '8px 16px'), [{ kind: 'spacing', value: '8px' }, { kind: 'spacing', value: '16px' }])
    })

    it('keeps a calc() expression as a single value', () => {
        assert.deepEqual(classifyDeclaration('margin-top', 'calc(100% - 8px)'), [{ kind: 'spacing', value: 'calc(100% - 8px)' }])
    })

    it('classifies sizes, radii and font properties', () => {
        assert.deepEqual(classifyDeclaration('min-height', '56px'), [{ kind: 'size', value: '56px' }])
        assert.deepEqual(classifyDeclaration('border-radius', '4px 8px'), [{ kind: 'radius', value: '4px' }, { kind: 'radius', value: '8px' }])
        assert.deepEqual(classifyDeclaration('font-size', '12px'), [{ kind: 'fontSize', value: '12px' }])
        assert.deepEqual(classifyDeclaration('font-weight', '600'), [{ kind: 'fontWeight', value: '600' }])
        assert.deepEqual(classifyDeclaration('line-height', '1.5'), [{ kind: 'lineHeight', value: '1.5' }])
    })

    it('keeps the case of font family names', () => {
        assert.deepEqual(classifyDeclaration('font-family', 'Inter,  sans-serif'), [{ kind: 'fontFamily', value: 'Inter, sans-serif' }])
    })

    it('keeps a border shorthand as one value', () => {
        assert.deepEqual(classifyDeclaration('border', '1px  solid #CCC'), [{ kind: 'border', value: '1px solid #ccc' }])
    })

    it('splits a multiple box-shadow into one value per shadow', () => {
        assert.deepEqual(classifyDeclaration('box-shadow', '0 1px 2px rgba(0,0,0,.1), 0 2px 4px rgba(0,0,0,.2)'), [{ kind: 'shadow', value: '0 1px 2px rgba(0, 0, 0, .1)' }, { kind: 'shadow', value: '0 2px 4px rgba(0, 0, 0, .2)' }])
    })

    it('classifies opacity, z-index and the transition duration', () => {
        assert.deepEqual(classifyDeclaration('opacity', '0.5'), [{ kind: 'opacity', value: '0.5' }])
        assert.deepEqual(classifyDeclaration('z-index', '10'), [{ kind: 'zIndex', value: '10' }])
        assert.deepEqual(classifyDeclaration('transition', 'opacity 200ms ease, transform .3s'), [{ kind: 'transitionDuration', value: '200ms' }, { kind: 'transitionDuration', value: '.3s' }])
        assert.deepEqual(classifyDeclaration('transition-duration', '150ms'), [{ kind: 'transitionDuration', value: '150ms' }])
    })

    it('ignores global keywords and properties it does not track', () => {
        assert.deepEqual(classifyDeclaration('color', 'inherit'), [])
        assert.deepEqual(classifyDeclaration('display', 'flex'), [])
    })

    it('keeps the case of a var() reference', () => {
        assert.deepEqual(classifyDeclaration('color', 'var(--Brand)'), [{ kind: 'color', value: 'var(--Brand)' }])
    })

    it('reads a plain color from the background shorthand but not a gradient', () => {
        assert.deepEqual(classifyDeclaration('background', '#fff'), [{ kind: 'color', value: '#fff' }])
        assert.deepEqual(classifyDeclaration('background', 'linear-gradient(red, blue)'), [])
    })
})

describe('classifyCustomPropertyValue', () => {

    it('recognises a color literal', () => {
        assert.deepEqual(classifyCustomPropertyValue('#00ACC1'), [{ kind: 'color', value: '#00acc1' }])
        assert.deepEqual(classifyCustomPropertyValue('hsl(0, 0%, 3.9%)'), [{ kind: 'color', value: 'hsl(0, 0%, 3.9%)' }])
    })

    it('does not guess the kind of any other value', () => {
        assert.deepEqual(classifyCustomPropertyValue('56px'), [])
        assert.deepEqual(classifyCustomPropertyValue('0 0% 3.9%'), [])
    })
})
