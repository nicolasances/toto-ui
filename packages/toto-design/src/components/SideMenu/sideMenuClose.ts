/** What a click in a SideMenu came from, and where the menu is. */
export interface SideMenuClick {
    part: 'item' | 'toggle'     // An item (a destination or an action) or a toggle (a setting).
    inOverlay: boolean          // Whether the menu is an overlay. A sidebar is always shown, so it never closes.
    closeOnClick?: boolean      // What the clicked part asks for. Unset means the default of its part.
}

/**
 * Tells whether a click in a SideMenu closes it.
 *
 * Rules (as toto-react's SideMenu):
 * - A sidebar never closes.
 * - In an overlay, an item click closes it unless the item sets closeOnClick to false.
 * - In an overlay, a toggle click keeps it open, so the new state can be seen, unless the toggle sets closeOnClick to true.
 *
 * @param {SideMenuClick} click - What was clicked and where.
 *
 * @returns {boolean} true if the menu closes.
 */
export function closesOnClick(click: SideMenuClick): boolean {

    if (!click.inOverlay) return false

    return click.closeOnClick ?? click.part === 'item'
}
