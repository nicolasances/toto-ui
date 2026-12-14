import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of SideMenu. */
export interface SideMenuProps {
    label: string               // The name of the navigation, announced by screen readers, e.g. "Main".
    children?: ReactNode        // The parts of the menu: SideMenuHeader, SideMenuItem, SideMenuToggle, SideMenuGroup, SideMenuSpacer, SideMenuFooter.
    className?: string          // Extra class names.
}

/**
 * The navigation menu of an app, built from its parts. As a sidebar it is a permanent column, made for AppShell's sidebar slot.
 */
export function SideMenu({ label, children, className }: SideMenuProps) {

    return <nav className={classNames('tds-side-menu', 'tds-side-menu--sidebar', className)} aria-label={label}>{children}</nav>
}
