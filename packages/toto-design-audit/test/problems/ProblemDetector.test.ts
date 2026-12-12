import assert from 'node:assert/strict'
import { ProblemDetector } from '../../src/problems/ProblemDetector.js'
import { Collection } from '../../src/model/Collection.js'

/** A collection where Tailwind was resolved, which is when "unused" can be told reliably. */
function resolvedCollection(): Collection {

    const collection = new Collection()

    collection.tailwind = { status: 'resolved', version: '3.4.19' }

    return collection
}

describe('ProblemDetector unused variables', () => {

    it('flags a variable that nothing refers to, with its location', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--spare', value: '#fff', selector: ':root', file: 'app/globals.css', line: 4 })

        const problems = new ProblemDetector().detect(collection)

        assert.equal(problems.length, 1)
        assert.deepEqual([problems[0].kind, problems[0].subject, problems[0].file, problems[0].line], ['unused-variable', '--spare', 'app/globals.css', 4])
        assert.match(problems[0].explanation, /never used/)
    })

    it('does not flag a variable used in CSS, in a string of a component, or by another variable', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--a', value: '1px', selector: ':root', file: 'a.css', line: 1 })
        collection.cssVariables.push({ name: '--b', value: '1px', selector: ':root', file: 'a.css', line: 2 })
        collection.cssVariables.push({ name: '--c', value: 'var(--b)', selector: ':root', file: 'a.css', line: 3 })
        collection.variableReferences.push({ name: '--a', property: 'padding', direct: true, file: 'a.css', line: 9 })
        collection.variableReferences.push({ name: '--b', property: '--c', direct: true, file: 'a.css', line: 3 })
        collection.variableReferences.push({ name: '--c', direct: false, file: 'x.tsx', line: 2 })

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('flags every declaration of an unused variable, one per place', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--spare', value: '#fff', selector: ':root', file: 'a.css', line: 1 })
        collection.cssVariables.push({ name: '--spare', value: '#000', selector: '.dark', file: 'a.css', line: 8 })

        assert.deepEqual(new ProblemDetector().detect(collection).map(problem => problem.line), [1, 8])
    })

    it('ignores Tailwind internal variables', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--tw-ring-offset-width', value: '0px', selector: '*', file: 'a.css', line: 1 })

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('does not tell what is unused when Tailwind classes exist but could not be resolved', () => {
        const collection = new Collection()
        collection.tailwind = { status: 'unsupported', version: '4.1.0', message: 'not supported' }
        collection.classUsages.push({ name: 'bg-primary', origin: 'className', file: 'a.tsx', line: 1 })
        collection.cssVariables.push({ name: '--primary', value: '#fff', selector: ':root', file: 'a.css', line: 1 })

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('still tells what is unused when Tailwind is missing and no class was found', () => {
        const collection = new Collection()
        collection.cssVariables.push({ name: '--spare', value: '#fff', selector: ':root', file: 'a.css', line: 1 })

        assert.equal(new ProblemDetector().detect(collection).length, 1)
    })
})

describe('ProblemDetector invalid color variables', () => {

    it('flags an HSL triple used directly as a color, naming where it is used', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--foreground', value: '0 0% 3.9%', selector: ':root', file: 'app/globals.css', line: 2 })
        collection.variableReferences.push({ name: '--foreground', property: 'color', direct: true, file: 'components/Card.tsx', line: 5 })

        const problems = new ProblemDetector().detect(collection)

        assert.equal(problems.length, 1)
        assert.deepEqual([problems[0].kind, problems[0].subject, problems[0].file, problems[0].line], ['invalid-color-variable', '--foreground', 'app/globals.css', 2])
        assert.match(problems[0].explanation, /0 0% 3\.9%/)
        assert.match(problems[0].explanation, /color/)
        assert.match(problems[0].explanation, /components\/Card\.tsx:5/)
    })

    it('does not flag an HSL triple that is only used inside hsl()', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--foreground', value: '0 0% 3.9%', selector: ':root', file: 'a.css', line: 2 })
        collection.variableReferences.push({ name: '--foreground', property: 'color', direct: false, file: 'a.css', line: 9 })

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('does not flag a valid color, a keyword, or a value that is itself a var() or a function', () => {
        const collection = resolvedCollection()

        for (const [name, value] of [['--a', '#fff'], ['--b', 'rgb(0 0 0 / 0.5)'], ['--c', 'red'], ['--d', 'var(--a)'], ['--e', 'color-mix(in srgb, red, blue)'], ['--f', 'transparent']]) {
            collection.cssVariables.push({ name, value, selector: ':root', file: 'a.css', line: 1 })
            collection.variableReferences.push({ name, property: 'background-color', direct: true, file: 'a.css', line: 9 })
        }

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('does not flag a non-color variable used for a non-color property', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--app-header-height', value: '56px', selector: ':root', file: 'a.css', line: 1 })
        collection.variableReferences.push({ name: '--app-header-height', property: 'height', direct: true, file: 'a.css', line: 9 })

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('flags a bare number used as a background color', () => {
        const collection = resolvedCollection()
        collection.cssVariables.push({ name: '--bg', value: '12', selector: ':root', file: 'a.css', line: 1 })
        collection.variableReferences.push({ name: '--bg', property: 'background', direct: true, file: 'a.css', line: 9 })

        assert.equal(new ProblemDetector().detect(collection)[0].kind, 'invalid-color-variable')
    })

    it('flags a broken variable even when Tailwind could not be resolved, since the CSS uses are known', () => {
        const collection = new Collection()
        collection.tailwind = { status: 'unsupported', message: 'not supported' }
        collection.cssVariables.push({ name: '--foreground', value: '0 0% 3.9%', selector: ':root', file: 'a.css', line: 1 })
        collection.variableReferences.push({ name: '--foreground', property: 'color', direct: true, file: 'a.css', line: 9 })

        assert.deepEqual(new ProblemDetector().detect(collection).map(problem => problem.kind), ['invalid-color-variable'])
    })
})

describe('ProblemDetector unused theme blocks', () => {

    it('flags a theme block when nothing in the components sets its class', () => {
        const collection = resolvedCollection()
        collection.themeBlocks.push({ selector: '.dark', token: 'dark', file: 'app/globals.css', line: 12 })
        collection.stringWords.add('flex')

        const problems = new ProblemDetector().detect(collection)

        assert.equal(problems.length, 1)
        assert.deepEqual([problems[0].kind, problems[0].subject, problems[0].file, problems[0].line], ['unused-theme-block', '.dark', 'app/globals.css', 12])
        assert.match(problems[0].explanation, /dark/)
    })

    it('does not flag a theme block whose class or attribute value appears as a string in a component', () => {
        const collection = resolvedCollection()
        collection.themeBlocks.push({ selector: '.dark', token: 'dark', file: 'a.css', line: 1 })
        collection.themeBlocks.push({ selector: '[data-theme="ocean"]', token: 'ocean', file: 'a.css', line: 5 })
        collection.stringWords.add('dark')
        collection.stringWords.add('ocean')

        assert.deepEqual(new ProblemDetector().detect(collection), [])
    })

    it('does not count dark: prefixed classes as activating the dark block', () => {
        const collection = resolvedCollection()
        collection.themeBlocks.push({ selector: '.dark', token: 'dark', file: 'a.css', line: 1 })
        collection.stringWords.add('dark:bg-black')

        assert.equal(new ProblemDetector().detect(collection).length, 1)
    })
})

describe('ProblemDetector order', () => {

    it('sorts problems by kind, file, line and subject', () => {
        const collection = resolvedCollection()
        collection.themeBlocks.push({ selector: '.dark', token: 'dark', file: 'a.css', line: 1 })
        collection.cssVariables.push({ name: '--z', value: '1px', selector: ':root', file: 'b.css', line: 1 })
        collection.cssVariables.push({ name: '--a', value: '1px', selector: ':root', file: 'a.css', line: 3 })
        collection.cssVariables.push({ name: '--b', value: '0 0% 1%', selector: ':root', file: 'a.css', line: 9 })
        collection.variableReferences.push({ name: '--b', property: 'color', direct: true, file: 'a.css', line: 20 })

        assert.deepEqual(new ProblemDetector().detect(collection).map(problem => [problem.kind, problem.subject]), [['invalid-color-variable', '--b'], ['unused-variable', '--a'], ['unused-variable', '--z'], ['unused-theme-block', '.dark']])
    })
})
