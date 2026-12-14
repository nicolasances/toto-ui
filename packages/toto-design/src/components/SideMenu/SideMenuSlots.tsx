import type { ReactNode } from 'react'

/** Props of SideMenuHeader and SideMenuFooter. */
export interface SideMenuSlotProps {
    children?: ReactNode        // The app's own content, e.g. a brand block or a user button.
}

/**
 * The top of a SideMenu, for the app's brand block.
 */
export function SideMenuHeader({ children }: SideMenuSlotProps) {

    return <div className="tds-side-menu__header">{children}</div>
}

/**
 * The bottom of a SideMenu, for the app's user button or similar.
 */
export function SideMenuFooter({ children }: SideMenuSlotProps) {

    return <div className="tds-side-menu__footer">{children}</div>
}

/**
 * Pushes the items after it to the bottom of the SideMenu.
 */
export function SideMenuSpacer() {

    return <div className="tds-side-menu__spacer" aria-hidden="true" />
}
