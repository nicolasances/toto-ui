import assert from 'node:assert/strict'
import { buildSiteNav, isCurrentLink } from '../../lib/siteNav'

describe('buildSiteNav', () => {

    it('links the site name to the home page', () => {
        assert.deepEqual(buildSiteNav([]).home, { label: 'Toto Design System', href: '/' })
    })

    it('lists the sections in order, Components being a group of its own', () => {
        assert.deepEqual(buildSiteNav([]).sections.map(section => section.href), ['/tokens', '/layout'])
    })

    it('opens the Components group with a link to the components overview', () => {
        assert.deepEqual(buildSiteNav([]).componentsOverview, { label: 'Overview', href: '/components' })
    })

    it('links every component to its page, in the order given', () => {
        assert.deepEqual(buildSiteNav(['AppShell', 'Row']).components, [
            { label: 'AppShell', href: '/components/AppShell' },
            { label: 'Row', href: '/components/Row' },
        ])
    })
})

describe('buildSiteNav, toto-react', () => {

    it('links the toto-react page after the Components group', () => {
        assert.deepEqual(buildSiteNav(['AppShell']).afterComponents, [{ label: 'toto-react', href: '/toto-react' }])
    })
})

describe('isCurrentLink', () => {

    it('marks Home as current on the home page only', () => {
        assert.equal(isCurrentLink('/', '/'), true)
        assert.equal(isCurrentLink('/', '/tokens'), false)
    })

    it('marks a page as current on itself and on the pages under it', () => {
        assert.equal(isCurrentLink('/components', '/components'), true)
        assert.equal(isCurrentLink('/components', '/components/AppShell'), true)
    })

    it('does not mark a page as current on a page that only shares its prefix', () => {
        assert.equal(isCurrentLink('/components/Row', '/components/RowGroup'), false)
        assert.equal(isCurrentLink('/layout', '/tokens'), false)
    })
})
