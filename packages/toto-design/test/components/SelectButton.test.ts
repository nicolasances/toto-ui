import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SelectButton, SelectButtonProps } from '../../src/components/SelectButton/SelectButton.js'
import { Icon } from '../../src/components/Icon/Icon.js'

const icon = createElement(Icon, { src: '/repo.svg' })

/** Renders a SelectButton to HTML. */
function render(props: SelectButtonProps): string {

    return renderToStaticMarkup(createElement(SelectButton, props))
}

describe('SelectButton', () => {

    it('is a real button that does not submit forms', () => {
        assert.match(render({ label: 'ape-ui' }), /^<button type="button"/)
    })

    it('shows its label', () => {
        assert.match(render({ label: 'ape-ui' }), /<span class="tds-select-button__label">ape-ui<\/span>/)
    })

    it('shows the icon before the label', () => {
        const html = render({ label: 'ape-ui', icon })

        assert.match(html, /<span class="tds-select-button__icon">/)
        assert.ok(html.indexOf('tds-select-button__icon') < html.indexOf('tds-select-button__label'))
    })

    it('has no icon slot without an icon', () => {
        assert.doesNotMatch(render({ label: 'ape-ui' }), /tds-select-button__icon/)
    })

    it('is not selected by default, and says so with aria-pressed', () => {
        const html = render({ label: 'ape-ui' })

        assert.match(html, /aria-pressed="false"/)
        assert.doesNotMatch(html, /tds-select-button--selected/)
    })

    it('is selected when asked, and says so with aria-pressed', () => {
        const html = render({ label: 'ape-ui', selected: true })

        assert.match(html, /aria-pressed="true"/)
        assert.match(html, /tds-select-button--selected/)
    })

    it('calls onClick on click, also when already selected', () => {
        let clicks = 0
        const element = SelectButton({ label: 'ape-ui', selected: true, onClick: () => clicks++ })

        element.props.onClick()

        assert.equal(clicks, 1)
    })

    it('is disabled when asked', () => {
        assert.match(render({ label: 'ape-ui', disabled: true }), /<button[^>]* disabled=""/)
    })

    it('is enabled by default', () => {
        assert.doesNotMatch(render({ label: 'ape-ui' }), /disabled/)
    })

    it('carries an aria-label when given', () => {
        assert.match(render({ label: 'ape-ui', 'aria-label': 'Repository ape-ui' }), /aria-label="Repository ape-ui"/)
    })

    it('adds extra class names', () => {
        assert.match(render({ label: 'ape-ui', className: 'mine' }), /class="tds-select-button mine"/)
    })
})
