import { useId, type ReactNode } from 'react'

/** Props of SideMenuGroup. */
export interface SideMenuGroupProps {
    label: string               // The name of the group, shown above its items.
    children?: ReactNode        // The items of the group, shown indented.
}

/**
 * A named group of items in a SideMenu, always open.
 */
export function SideMenuGroup({ label, children }: SideMenuGroupProps) {

    const labelId = useId()

    return (
        <div role="group" aria-labelledby={labelId} className="tds-side-menu-group">
            <span id={labelId} className="tds-side-menu-group__label">{label}</span>
            <div className="tds-side-menu-group__items">{children}</div>
        </div>
    )
}
