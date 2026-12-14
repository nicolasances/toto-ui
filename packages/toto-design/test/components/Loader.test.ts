import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Loader, LoaderProps } from '../../src/components/Loader/Loader.js'

/** Renders a Loader to HTML. */
function render(props: LoaderProps = {}): string {

    return renderToStaticMarkup(createElement(Loader, props))
}

describe('Loader', () => {

    it('is a bar with the default label, announced as a status', () => {
        assert.equal(render(), '<div class="tds-loader tds-loader--bar" role="status"><span class="tds-loader__label">Loading…</span><span class="tds-loader__bar" aria-hidden="true"></span></div>')
    })

    it('takes the label of the app', () => {
        assert.match(render({ label: 'Henter lektioner' }), />Henter lektioner</)
    })

    it('hides the label visually but keeps it in the markup for screen readers', () => {
        assert.match(render({ hideLabel: true }), /<span class="tds-loader__label tds-loader__label--hidden">Loading…<\/span>/)
    })

    it('is a spinner of size m by default, with the label hidden visually', () => {
        const html = render({ form: 'spinner' })

        assert.match(html, /class="tds-loader tds-loader--spinner tds-loader--m" role="status"/)
        assert.match(html, /tds-loader__label--hidden">Loading…</)
        assert.match(html, /<span class="tds-loader__ring" aria-hidden="true">/)
    })

    it('takes the spinner size s', () => {
        assert.match(render({ form: 'spinner', size: 's' }), /tds-loader--spinner tds-loader--s"/)
    })

    it('can show the label next to a spinner', () => {
        assert.match(render({ form: 'spinner', hideLabel: false }), /<span class="tds-loader__label">Loading…<\/span>/)
    })

    it('adds its class names', () => {
        assert.match(render({ className: 'my-loader' }), /class="tds-loader tds-loader--bar my-loader"/)
    })
})
