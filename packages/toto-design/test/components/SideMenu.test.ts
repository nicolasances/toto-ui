import assert from 'node:assert/strict'
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SideMenu } from '../../src/components/SideMenu/SideMenu.js'
import { SideMenuItem } from '../../src/components/SideMenu/SideMenuItem.js'
import { SideMenuToggle } from '../../src/components/SideMenu/SideMenuToggle.js'
import { SideMenuGroup } from '../../src/components/SideMenu/SideMenuGroup.js'
import { SideMenuHeader, SideMenuFooter, SideMenuSpacer } from '../../src/components/SideMenu/SideMenuSlots.js'

/** A link component standing in for an app's router link (Next's Link). */
function AppLink({ href, children, ...rest }: { href: string, children?: ReactNode }) {

    return createElement('a', { href, 'data-app-link': 'yes', ...rest }, children)
}

describe('SideMenu', () => {

    it('is a navigation landmark named by its label', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenu, { label: 'Main' })), /^<nav class="tds-side-menu tds-side-menu--sidebar" aria-label="Main">/)
    })

    it('shows its children in order', () => {

        const html = renderToStaticMarkup(createElement(SideMenu, { label: 'Main', children: [createElement('i', { key: 1, id: 'a' }), createElement('i', { key: 2, id: 'b' })] }))

        assert.match(html, /<i id="a"><\/i><i id="b"><\/i>/)
    })
})

describe('SideMenuItem', () => {

    it('is a real button when it has an action', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuItem, { label: 'Modules', onClick: () => {} })), /^<button type="button" class="tds-side-menu-item">/)
    })

    it('is a link when it has an href', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuItem, { label: 'Home', href: '/home' })), /^<a href="\/home" class="tds-side-menu-item">/)
    })

    it('renders the link with the app\'s link component when one is given', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuItem, { label: 'Home', href: '/home', as: AppLink })), /^<a href="\/home" data-app-link="yes"/)
    })

    it('shows its icon before its label', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuItem, { label: 'Home', href: '/', icon: createElement('b', { id: 'icon' }) })), /<span class="tds-side-menu-item__icon"><b id="icon"><\/b><\/span><span class="tds-side-menu-item__label">Home<\/span>/)
    })

    it('is announced as the current page and styled as active when active', () => {

        const html = renderToStaticMarkup(createElement(SideMenuItem, { label: 'Home', href: '/', active: true }))

        assert.match(html, /aria-current="page"/)
        assert.match(html, /tds-side-menu-item--active/)
    })

    it('is not marked current when not active', () => {
        assert.doesNotMatch(renderToStaticMarkup(createElement(SideMenuItem, { label: 'Home', href: '/' })), /aria-current/)
    })
})

describe('SideMenuToggle', () => {

    it('is a switch announcing whether it is on', () => {

        const on = renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Car mode', on: true, onClick: () => {} }))
        const off = renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Car mode', on: false, onClick: () => {} }))

        assert.match(on, /^<button type="button" role="switch" aria-checked="true"/)
        assert.match(off, /aria-checked="false"/)
    })

    it('shows ON and OFF by default', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Car mode', on: true, onClick: () => {} })), />ON</)
        assert.match(renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Car mode', on: false, onClick: () => {} })), />OFF</)
    })

    it('shows the app\'s own on and off text', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Bilmode', on: true, onText: 'TIL', offText: 'FRA', onClick: () => {} })), />TIL</)
    })

    it('hides the pill from screen readers, since the switch state is announced already', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuToggle, { label: 'Car mode', on: true, onClick: () => {} })), /<span class="tds-side-menu-toggle__pill tds-side-menu-toggle__pill--on" aria-hidden="true">ON<\/span>/)
    })
})

describe('SideMenuGroup', () => {

    it('is a group named by its visible label', () => {

        const html = renderToStaticMarkup(createElement(SideMenuGroup, { label: 'Components', children: createElement('i', { id: 'child' }) }))
        const id = /<span id="([^"]+)" class="tds-side-menu-item__label">Components<\/span>/.exec(html)?.[1]

        assert.ok(id)
        assert.match(html, new RegExp(`^<div role="group" aria-labelledby="${id}" class="tds-side-menu-group">`))
        assert.match(html, /<div class="tds-side-menu-group__items"><i id="child"><\/i><\/div>/)
    })

    it('shows its label as a row like an item, with an empty icon slot when there is no icon', () => {

        const html = renderToStaticMarkup(createElement(SideMenuGroup, { label: 'Components' }))

        assert.match(html, /<div class="tds-side-menu-item"><span class="tds-side-menu-item__icon"><\/span><span id="[^"]+" class="tds-side-menu-item__label">Components<\/span><\/div>/)
    })

    it('shows its icon before the label, hidden from screen readers', () => {

        const html = renderToStaticMarkup(createElement(SideMenuGroup, { label: 'Components', icon: '/icons/puzzle.svg' }))

        assert.match(html, /<span class="tds-side-menu-item__icon"><span class="tds-icon" aria-hidden="true"><span class="tds-icon__glyph" style="mask-image:url\(&quot;\/icons\/puzzle\.svg&quot;\)/)
    })
})

describe('SideMenu slots', () => {

    it('places the header, the spacer and the footer', () => {
        assert.match(renderToStaticMarkup(createElement(SideMenuHeader, { children: 'Tome' })), /^<div class="tds-side-menu__header">Tome<\/div>$/)
        assert.match(renderToStaticMarkup(createElement(SideMenuFooter, { children: 'User' })), /^<div class="tds-side-menu__footer">User<\/div>$/)
        assert.equal(renderToStaticMarkup(createElement(SideMenuSpacer)), '<div class="tds-side-menu__spacer" aria-hidden="true"></div>')
    })
})

describe('SideMenu as an overlay', () => {

    it('is a dialog holding the navigation, closed until the page opens it', () => {

        const html = renderToStaticMarkup(createElement(SideMenu, { label: 'Main', variant: 'overlay', open: false, onClose: () => {} }))

        assert.match(html, /^<dialog class="tds-side-menu-dialog" aria-label="Main"><nav class="tds-side-menu tds-side-menu--overlay" aria-label="Main">/)
        assert.doesNotMatch(html, /<dialog[^>]* open/)
    })
})
