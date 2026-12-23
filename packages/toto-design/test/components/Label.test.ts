import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Label } from '../../src/components/Label/Label.js'

describe('Label', () => {

    it('is a label tied to its input', () => {
        assert.equal(renderToStaticMarkup(createElement(Label, { htmlFor: 'email', children: 'Email' })), '<label class="tds-label" for="email">Email</label>')
    })

    it('shows a required marker that is not read out, since the input itself is marked required', () => {
        assert.match(renderToStaticMarkup(createElement(Label, { htmlFor: 'email', required: true, children: 'Email' })), /Email<span class="tds-label__required" aria-hidden="true">\*<\/span>/)
    })

    it('has the default tone unless told otherwise', () => {
        assert.doesNotMatch(renderToStaticMarkup(createElement(Label, { htmlFor: 'email', children: 'Email' })), /tds-label--on-dark/)
    })

    it('can be read on a dark background, with the tone on-dark', () => {
        assert.match(renderToStaticMarkup(createElement(Label, { htmlFor: 'email', tone: 'on-dark', children: 'Email' })), /<label class="tds-label tds-label--on-dark"/)
    })
})
