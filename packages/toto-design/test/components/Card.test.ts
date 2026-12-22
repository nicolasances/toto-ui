import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Card, CardProps } from '../../src/components/Card/Card.js'
import { CardHeader } from '../../src/components/Card/CardHeader.js'

/** Renders a Card to HTML. */
function render(props: CardProps): string {

    return renderToStaticMarkup(createElement(Card, props))
}

describe('Card', () => {

    it('is a subtle surface with the default padding', () => {
        assert.equal(render({ children: 'Body' }), '<div class="tds-card tds-card--subtle tds-card--padding-4">Body</div>')
    })

    it('takes a variant and a padding', () => {
        assert.match(render({ variant: 'outlined', padding: '6', children: 'Body' }), /class="tds-card tds-card--outlined tds-card--padding-6"/)
    })

    it('has a raised variant', () => {
        assert.match(render({ variant: 'raised', children: 'Body' }), /class="tds-card tds-card--raised tds-card--padding-4"/)
    })

    it('is a real button when it is clickable, so the keyboard works without extra code', () => {
        assert.match(render({ onClick: () => {}, children: 'Body' }), /^<button type="button" class="tds-card tds-card--subtle tds-card--padding-4 tds-card--clickable">Body<\/button>$/)
    })

    it('adds its class names', () => {
        assert.match(render({ className: 'my-card', children: 'Body' }), /class="tds-card tds-card--subtle tds-card--padding-4 my-card"/)
    })
})

describe('CardHeader', () => {

    it('shows its title as a second-level heading by default', () => {
        assert.equal(renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar' })), '<div class="tds-card-header"><h2 class="tds-card-header__title">Grammar</h2></div>')
    })

    it('takes another heading level', () => {
        assert.match(renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar', as: 'h3' })), /<h3 class="tds-card-header__title">Grammar<\/h3>/)
    })

    it('shows an icon before the title and trailing content after it', () => {

        const html = renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar', icon: createElement('i', { id: 'icon' }), trailing: createElement('b', { id: 'count' }) }))

        assert.match(html, /<span class="tds-card-header__icon"><i id="icon"><\/i><\/span><h2[^>]*>Grammar<\/h2><span class="tds-card-header__trailing"><b id="count"><\/b><\/span>/)
    })

    it('is not a band by default', () => {
        assert.doesNotMatch(renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar' })), /band/)
    })

    it('can be a band', () => {
        assert.match(renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar', band: true })), /^<div class="tds-card-header tds-card-header--band">/)
    })

    it('shows a subtitle after the title, outside the heading, with a separator hidden from screen readers', () => {

        const html = renderToStaticMarkup(createElement(CardHeader, { title: 'Grammar', subtitle: '3 issues' }))

        assert.match(html, /<h2 class="tds-card-header__title">Grammar<\/h2><span class="tds-card-header__subtitle"><span aria-hidden="true">·<\/span> 3 issues<\/span>/)
    })
})
