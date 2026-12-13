import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Button, ButtonProps } from '../../src/components/Button/Button.js'
import { Icon } from '../../src/components/Icon/Icon.js'

const icon = createElement(Icon, { src: '/next.svg' })

/** Renders a Button to HTML. */
function render(props: ButtonProps): string {

    return renderToStaticMarkup(createElement(Button, props))
}

describe('Button', () => {

    it('is a real button that does not submit forms by default', () => {
        assert.match(render({ icon, 'aria-label': 'Next' }), /^<button type="button"/)
    })

    it('can submit a form when asked', () => {
        assert.match(render({ label: 'Save', type: 'submit' }), /^<button type="submit"/)
    })

    it('is round, primary and medium by default when it only has an icon', () => {
        assert.match(render({ icon, 'aria-label': 'Next' }), /class="tds-button tds-button--primary tds-button--m tds-button--round"/)
    })

    it('carries the accessible label of an icon-only button', () => {
        assert.match(render({ icon, 'aria-label': 'Next' }), /aria-label="Next"/)
    })

    it('is a pill with its label when it has a label', () => {
        const html = render({ label: 'New review', icon })

        assert.match(html, /tds-button--pill/)
        assert.match(html, /<span class="tds-button__label">New review<\/span>/)
    })

    it('puts the icon before the label', () => {
        assert.match(render({ label: 'New review', icon }), /tds-button__icon.*tds-button__label/)
    })

    it('takes a variant and a size', () => {
        assert.match(render({ label: 'Done', variant: 'ghost', size: 's' }), /tds-button--ghost tds-button--s/)
    })

    it('is disabled', () => {
        assert.match(render({ label: 'Save', disabled: true }), /disabled=""/)
    })

    it('is disabled and announced as busy while loading', () => {
        const html = render({ label: 'Save', loading: true })

        assert.match(html, /disabled=""/)
        assert.match(html, /aria-busy="true"/)
        assert.match(html, /tds-button--loading/)
    })

    it('announces the pressed state of a toggle', () => {
        assert.match(render({ icon, 'aria-label': 'Mark as known', 'aria-pressed': true }), /aria-pressed="true"/)
    })

    it('warns in development when an icon-only button has no accessible label', () => {

        const warnings: string[] = []
        const original = console.warn
        console.warn = (message: string) => { warnings.push(message) }

        try {
            render({ icon } as ButtonProps)
        }
        finally {
            console.warn = original
        }

        assert.equal(warnings.length, 1)
        assert.match(warnings[0], /aria-label/)
    })
})
