import { createContext, useContext } from 'react'
import { closesOnClick } from './sideMenuClose'

/** What a SideMenu tells its parts. */
interface SideMenuContextValue {
    close?: () => void          // Closes the menu. Set only when the menu is an overlay.
}

/** The context of the SideMenu around a part. Outside an overlay it has no close. */
export const SideMenuContext = createContext<SideMenuContextValue>({})

/**
 * Wraps the click handler of a SideMenu part, so the menu closes after it when the close rules say so.
 *
 * @param {'item' | 'toggle'} part - The kind of part.
 * @param {(() => void) | undefined} onClick - The app's handler.
 * @param {boolean | undefined} closeOnClick - What the part asks for.
 *
 * @returns {(() => void) | undefined} The handler to put on the element, or undefined when there is nothing to do.
 */
export function useSideMenuClick(part: 'item' | 'toggle', onClick: (() => void) | undefined, closeOnClick: boolean | undefined): (() => void) | undefined {

    const { close } = useContext(SideMenuContext)

    if (!close || !closesOnClick({ part, inOverlay: true, closeOnClick })) return onClick

    return () => {

        onClick?.()
        close()
    }
}
