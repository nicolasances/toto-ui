import assert from 'node:assert/strict'
import { closesOnClick } from '../../src/components/SideMenu/sideMenuClose.js'

describe('closesOnClick', () => {

    it('closes the overlay after an item is clicked, by default', () => {
        assert.equal(closesOnClick({ part: 'item', inOverlay: true }), true)
    })

    it('keeps the overlay open after an item click when the item asks for it', () => {
        assert.equal(closesOnClick({ part: 'item', inOverlay: true, closeOnClick: false }), false)
    })

    it('keeps the overlay open after a toggle is clicked, by default, so the new state can be seen', () => {
        assert.equal(closesOnClick({ part: 'toggle', inOverlay: true }), false)
    })

    it('closes the overlay after a toggle click when the toggle asks for it', () => {
        assert.equal(closesOnClick({ part: 'toggle', inOverlay: true, closeOnClick: true }), true)
    })

    it('never closes anything in a sidebar, which is always shown', () => {
        assert.equal(closesOnClick({ part: 'item', inOverlay: false }), false)
        assert.equal(closesOnClick({ part: 'toggle', inOverlay: false, closeOnClick: true }), false)
    })
})
