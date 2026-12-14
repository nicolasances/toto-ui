import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Skeleton, SkeletonProps } from '../../src/components/Skeleton/Skeleton.js'

/** Renders a Skeleton to HTML. */
function render(props: SkeletonProps = {}): string {

    return renderToStaticMarkup(createElement(Skeleton, props))
}

describe('Skeleton', () => {

    it('is a line by default, hidden from screen readers', () => {
        assert.equal(render(), '<span class="tds-skeleton tds-skeleton--line" aria-hidden="true"></span>')
    })

    it('takes a shape', () => {
        assert.match(render({ shape: 'block' }), /tds-skeleton--block/)
        assert.match(render({ shape: 'circle' }), /tds-skeleton--circle/)
    })

    it('passes its class names through, for the size', () => {
        assert.match(render({ className: 'h-4 w-1/2' }), /class="tds-skeleton tds-skeleton--line h-4 w-1\/2"/)
    })
})
