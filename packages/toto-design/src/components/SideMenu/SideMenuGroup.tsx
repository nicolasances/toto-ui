import { useId, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon';

/** Props of SideMenuGroup. */
export interface SideMenuGroupProps {
    label: string               // The name of the group, shown above its items.
    children?: ReactNode        // The items of the group, shown indented.
    icon?: string;              // Optional icon for the group. E.g. "/icons/group.svg"
}

/**
 * A named group of items in a SideMenu, always open.
 */
export function SideMenuGroup({ label, children, icon }: SideMenuGroupProps) {

    const labelId = useId()

    return (
        <div role="group" aria-labelledby={labelId} className="tds-side-menu-group">
            <div className="tds-side-menu-item">
                <span className="tds-side-menu-item__icon">{icon && <Icon src={icon} />}</span>
                <span id={labelId} className="tds-side-menu-item__label">{label}</span>
            </div>
            <div className="tds-side-menu-group__items">{children}</div>
        </div>
    )
}
