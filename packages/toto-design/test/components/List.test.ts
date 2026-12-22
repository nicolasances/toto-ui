import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { List, ListProps } from '../../src/components/List/List.js'
import { ListItem } from '../../src/components/List/ListItem.js'

/** Renders a List to HTML. */
function render(props: ListProps): string {

    return renderToStaticMarkup(createElement(List, props))
}

const twoItems = [createElement(ListItem, { key: 'a', title: 'Hej' }), createElement(ListItem, { key: 'b', title: 'Tak' })]

describe('List', () => {

    it('is a list of its items', () => {
        assert.match(render({ children: twoItems }), /^<ul class="tds-list"><li class="tds-list-item">.*Hej.*<\/li><li class="tds-list-item">.*Tak.*<\/li><\/ul>$/)
    })

    it('draws dividers between items when asked', () => {
        assert.match(render({ dividers: true, children: twoItems }), /^<ul class="tds-list tds-list--dividers">/)
    })

    it('shows three skeleton rows instead of its items while loading, announced as busy', () => {

        const html = render({ loading: true, children: twoItems })

        assert.match(html, /^<ul class="tds-list" aria-busy="true" aria-label="Loading">/)
        assert.equal(html.match(/class="tds-list__skeleton"/g)?.length, 3)
        assert.match(html, /<span class="tds-skeleton tds-skeleton--circle tds-list__skeleton-icon" aria-hidden="true">/)
        assert.doesNotMatch(html, /Hej/)
    })

    it('takes the label announced while loading', () => {
        assert.match(render({ loading: true, loadingLabel: 'Henter kilder' }), /aria-label="Henter kilder"/)
    })

    it('shows the empty state when it has no items', () => {
        assert.equal(render({ empty: 'No sources yet.', children: [] }), '<div class="tds-list__empty">No sources yet.</div>')
    })

    it('does not show the empty state while loading', () => {
        assert.doesNotMatch(render({ loading: true, empty: 'No sources yet.' }), /No sources yet/)
    })

    it('ignores children that render nothing when deciding it is empty', () => {
        assert.match(render({ empty: 'No sources yet.', children: [null, false] }), /No sources yet/)
    })

    it('renders nothing when it has no items and no empty state', () => {
        assert.equal(render({}), '')
    })
})

describe('ListItem', () => {

    it('is a row with its title and subtitle', () => {
        assert.equal(
            renderToStaticMarkup(createElement(ListItem, { title: 'DR Nyheder', subtitle: '12 sentences' })),
            '<li class="tds-list-item"><div class="tds-list-item__row"><span class="tds-list-item__text"><span class="tds-list-item__title">DR Nyheder</span><span class="tds-list-item__subtitle">12 sentences</span></span></div></li>',
        )
    })

    it('cuts its title on one line by default', () => {
        assert.doesNotMatch(renderToStaticMarkup(createElement(ListItem, { title: 'A long title' })), /--wrap/)
    })

    it('lets its title wrap on several lines when asked', () => {
        assert.match(renderToStaticMarkup(createElement(ListItem, { title: 'A long title', wrap: true })), /<span class="tds-list-item__title tds-list-item__title--wrap">A long title<\/span>/)
    })

    it('shows its icon in a round frame', () => {
        assert.match(renderToStaticMarkup(createElement(ListItem, { title: 'DR Nyheder', icon: createElement('i', { id: 'icon' }) })), /<span class="tds-list-item__icon"><i id="icon"><\/i><\/span><span class="tds-list-item__text">/)
    })

    it('shows a leading element without the frame', () => {
        assert.match(renderToStaticMarkup(createElement(ListItem, { title: 'Anna', leading: createElement('img', { alt: '' }) })), /<span class="tds-list-item__leading"><img alt=""\/><\/span>/)
    })

    it('shows trailing content at the end and free content under the text', () => {

        const html = renderToStaticMarkup(createElement(ListItem, { title: 'DR Nyheder', trailing: createElement('b', null, '12'), children: createElement('em', null, 'Updated today') }))

        assert.match(html, /<span class="tds-list-item__title">DR Nyheder<\/span><em>Updated today<\/em><\/span><span class="tds-list-item__trailing"><b>12<\/b><\/span>/)
    })

    it('is a real button inside the list item when it is clickable', () => {
        assert.match(renderToStaticMarkup(createElement(ListItem, { title: 'DR Nyheder', onClick: () => {} })), /^<li class="tds-list-item"><button type="button" class="tds-list-item__row tds-list-item__row--clickable">/)
    })
})
