import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { useSideMenuClick } from './SideMenuContext'

/** Props of SideMenuToggle. */
export interface SideMenuToggleProps {
    label: string               // What the setting is, e.g. "Car mode".
    on: boolean                 // Whether the setting is on.
    onClick: () => void         // Called when the setting is switched. The app flips its own state.
    icon?: ReactNode            // Shown before the label, usually an Icon.
    onText?: string             // The text of the pill when on. Defaults to "ON".
    offText?: string            // The text of the pill when off. Defaults to "OFF".
    closeOnClick?: boolean      // In an overlay: whether a click closes the menu. Defaults to false, so the new state can be seen.
    className?: string          // Extra class names.
}

/**
 * An on/off setting in a SideMenu. It is a switch for screen readers, and shows its state in a pill.
 */
export function SideMenuToggle({ label, on, onClick, icon, onText = 'ON', offText = 'OFF', closeOnClick, className }: SideMenuToggleProps) {

    const handleClick = useSideMenuClick('toggle', onClick, closeOnClick)

    return (
        <button type="button" role="switch" aria-checked={on} className={classNames('tds-side-menu-item', 'tds-side-menu-toggle', className)} onClick={handleClick}>
            {icon && <span className="tds-side-menu-item__icon">{icon}</span>}
            <span className="tds-side-menu-item__label">{label}</span>
            <span className={classNames('tds-side-menu-toggle__pill', on && 'tds-side-menu-toggle__pill--on')} aria-hidden="true">{on ? onText : offText}</span>
        </button>
    )
}
