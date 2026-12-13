import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Icon } from '../../src/components/Icon/Icon.js'

describe('Icon', () => {

    it('draws the SVG as a mask, so it takes the current color by default', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg' }))

        assert.match(html, /class="tds-icon"/)
        assert.match(html, /mask-image:url\(&quot;\/next.svg&quot;\)/)
        assert.doesNotMatch(html, /--tds-icon-color/)
    })

    it('is hidden from assistive technology when it has no label', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg' }))

        assert.match(html, /aria-hidden="true"/)
        assert.doesNotMatch(html, /role="img"/)
    })

    it('is announced as an image with its label when it has one', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg', label: 'Next' }))

        assert.match(html, /role="img"/)
        assert.match(html, /aria-label="Next"/)
        assert.doesNotMatch(html, /aria-hidden/)
    })

    it('takes a text color token', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg', color: 'highlight' }))

        assert.match(html, /--tds-icon-color:var\(--tds-color-text-highlight\)/)
    })

    it('takes a size from the icon size scale', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg', size: 's' }))

        assert.match(html, /class="tds-icon tds-icon--s"/)
    })

    it('draws the glyph on its own layer, so the background is not clipped by the glyph mask', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg', backgroundSrc: '/circle.svg' }))

        assert.match(html, /^<span class="tds-icon"[^>]*><span class="tds-icon__background"[^>]*><\/span><span class="tds-icon__glyph"[^>]*mask-image:url\(&quot;\/next.svg&quot;\)/)
    })

    it('draws the background SVG behind the icon, with its opacity', () => {
        const html = renderToStaticMarkup(createElement(Icon, { src: '/next.svg', backgroundSrc: '/circle.svg', backgroundOpacity: 0.3 }))

        assert.match(html, /class="tds-icon__background"[^>]*mask-image:url\(&quot;\/circle.svg&quot;\)[^>]*opacity:0.3/)
    })
})
