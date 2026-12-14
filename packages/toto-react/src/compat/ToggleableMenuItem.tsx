import { Icon, SideMenuToggle } from 'toto-design'
import { deprecationWarnings } from './DeprecationWarnings'

/** Props of ToggleableMenuItem. */
export interface ToggleableMenuItemProps {
    label: string                   // What the setting is.
    iconPath?: string               // The URL of the SVG icon shown before the label.
    iconAlt?: string                // What the icon means. Without it, the icon is decorative: the label already says it.
    isActive: boolean               // Whether the setting is on.
    onClick: () => void             // Called when the setting is switched.
    activeText?: string             // The text of the pill when on. Defaults to "ON".
    inactiveText?: string           // The text of the pill when off. Defaults to "OFF".
}

/** Props of the toggleable items of a SideMenu: the same as ToggleableMenuItem, with an id and whether a click closes the menu. */
export interface SideMenuToggleableItem extends ToggleableMenuItemProps {
    id?: string                     // Identifies the item in the menu.
    closeOnClick?: boolean          // Whether a click closes the menu. Defaults to false, so the new state can be seen.
}

/**
 * An on/off setting in a menu, now a toto-design SideMenuToggle.
 *
 * @deprecated Use SideMenuToggle from toto-design (see the migration table in SideMenuToggle.json). Removed in toto-react 2.0.0.
 */
export default function ToggleableMenuItem(props: ToggleableMenuItemProps) {

    deprecationWarnings.warn('ToggleableMenuItem', 'SideMenuToggle')

    return <MenuToggle {...props} />
}

/**
 * The SideMenuToggle that a ToggleableMenuItem and the toggles of the deprecated SideMenu both render, without warning.
 */
export function MenuToggle({ label, iconPath, iconAlt, isActive, onClick, activeText, inactiveText, closeOnClick }: SideMenuToggleableItem) {

    return <SideMenuToggle label={label} on={isActive} onClick={onClick} icon={iconPath && <Icon src={iconPath} label={iconAlt} />} onText={activeText} offText={inactiveText} closeOnClick={closeOnClick} />
}
