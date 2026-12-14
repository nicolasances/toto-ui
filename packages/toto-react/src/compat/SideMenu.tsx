'use client'

import { useState } from 'react'
import { Button, Icon, SideMenu as DesignSideMenu, SideMenuItem as DesignSideMenuItem, SideMenuSpacer } from 'toto-design'
import { deprecationWarnings } from './DeprecationWarnings'
import { MenuToggle, SideMenuToggleableItem } from './ToggleableMenuItem'

/** An action item of the SideMenu. */
export interface SideMenuItem {
    id?: string                     // Identifies the item in the menu. Defaults to the label and the position.
    label: string                   // The text of the item.
    iconPath?: string               // The URL of the SVG icon shown before the label.
    iconAlt?: string                // What the icon means. Without it, the icon is decorative: the label already says it.
    onClick: () => void             // What the item does.
    closeOnClick?: boolean          // Whether a click closes the menu. Defaults to true.
}

/** Props of SideMenu. */
interface SideMenuProps {
    items?: SideMenuItem[]                          // The action items, from the top.
    toggleableItems?: SideMenuToggleableItem[]      // The on/off settings, at the bottom.
}

/**
 * A menu button fixed in the top right corner of the page that opens a menu sliding in from the right, now a toto-design SideMenu overlay.
 *
 * @deprecated Use SideMenu with variant="overlay", SideMenuItem and SideMenuToggle from toto-design (see SideMenu.json). Removed in toto-react 2.0.0.
 */
export default function SideMenu({ items = [], toggleableItems = [] }: SideMenuProps) {

    deprecationWarnings.warn('SideMenu', 'SideMenu with variant="overlay"')

    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <div className="ttr-side-menu-trigger">
                <Button icon={<Icon src="/images/menu.svg" />} aria-label="Menu" variant="ghost" onClick={() => setIsOpen(!isOpen)} />
            </div>

            <DesignSideMenu variant="overlay" label="Menu" open={isOpen} onClose={() => setIsOpen(false)}>
                {items.map((item, index) => <DesignSideMenuItem key={item.id ?? `${item.label}-${index}`} label={item.label} icon={item.iconPath && <Icon src={item.iconPath} label={item.iconAlt} />} onClick={item.onClick} closeOnClick={item.closeOnClick} />)}

                <SideMenuSpacer />

                {toggleableItems.map((item, index) => <MenuToggle key={item.id ?? `${item.label}-${index}`} {...item} />)}
            </DesignSideMenu>
        </>
    )
}
