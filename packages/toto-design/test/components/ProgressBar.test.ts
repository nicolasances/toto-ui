import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProgressBar, ProgressBarProps } from '../../src/components/ProgressBar/ProgressBar.js'

/** Renders a ProgressBar to HTML. */
function render(props: ProgressBarProps): string {

    return renderToStaticMarkup(createElement(ProgressBar, props))
}

describe('ProgressBar', () => {

    it('is a progressbar with its value, range and accessible name', () => {
        const html = render({ value: 7, max: 20, label: 'Lessons completed' })

        assert.match(html, /role="progressbar" aria-valuenow="7" aria-valuemin="0" aria-valuemax="20" aria-label="Lessons completed"/)
    })

    it('fills the share of the maximum', () => {
        assert.match(render({ value: 5, max: 20 }), /style="width:25%"/)
    })

    it('clamps a value below 0 to an empty bar', () => {
        const html = render({ value: -3, max: 10 })

        assert.match(html, /aria-valuenow="0"/)
        assert.match(html, /style="width:0%"/)
    })

    it('clamps a value above max to a full bar', () => {
        const html = render({ value: 15, max: 10 })

        assert.match(html, /aria-valuenow="10"/)
        assert.match(html, /style="width:100%"/)
    })

    it('renders an empty bar, without dividing by zero, when max is 0 or less', () => {
        for (const max of [0, -5]) {
            const html = render({ value: 3, max })

            assert.match(html, /aria-valuenow="0" aria-valuemin="0" aria-valuemax="0"/)
            assert.match(html, /style="width:0%"/)
        }
    })

    it('is size m by default and takes size s', () => {
        assert.match(render({ value: 1, max: 2 }), /class="tds-progress tds-progress--m"/)
        assert.match(render({ value: 1, max: 2, size: 's' }), /class="tds-progress tds-progress--s"/)
    })

    it('hides the number by default and shows value/max before the bar with showValue', () => {
        assert.doesNotMatch(render({ value: 7, max: 20 }), /tds-progress__value/)
        assert.match(render({ value: 7, max: 20, showValue: true }), /<span class="tds-progress__value"><span class="tds-progress__current">7<\/span><span class="tds-progress__max">\/20<\/span><\/span><div class="tds-progress__track"/)
    })

    it('adds its class names', () => {
        assert.match(render({ value: 1, max: 2, className: 'my-bar' }), /class="tds-progress tds-progress--m my-bar"/)
    })
})
