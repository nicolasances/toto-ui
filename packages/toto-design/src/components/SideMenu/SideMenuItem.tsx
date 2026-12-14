import type { ElementType, ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { useSideMenuClick } from './SideMenuContext'

/** Props shared by every SideMenuItem. */
interface SideMenuItemBaseProps {
    label: string               // The text of the item.
    icon?: ReactNode            // Shown before the label, usually an Icon.
    active?: boolean            // The item of the page being shown. It is highlighted and announced as the current page.
    closeOnClick?: boolean      // In an overlay: whether a click closes the menu. Defaults to true.
    className?: string          // Extra class names.
}

/** A SideMenuItem that runs an action: a button. */
interface SideMenuActionItemProps extends SideMenuItemBaseProps {
    onClick: () => void         // What the item does.
    href?: never
    as?: never
}

/** A SideMenuItem that goes to a page: a link. */
interface SideMenuLinkItemProps extends SideMenuItemBaseProps {
    href: string                // Where the item goes.
    as?: ElementType            // The app's link component, e.g. Next's Link, so navigation stays inside the app. Defaults to a plain <a>.
    onClick?: () => void        // Also run when the link is followed.
}

/** Props of SideMenuItem: either an action (onClick) or a link (href). */
export type SideMenuItemProps = SideMenuActionItemProps | SideMenuLinkItemProps

/**
 * One item of a SideMenu: an icon and a label. With href it is a link, rendered with the app's link component when given; with onClick only, a button.
 */
export function SideMenuItem(props: SideMenuItemProps) {

    const { label, icon, active, closeOnClick, className } = props
    const onClick = useSideMenuClick('item', props.onClick, closeOnClick)
    const shared = { className: classNames('tds-side-menu-item', active && 'tds-side-menu-item--active', className), 'aria-current': active ? 'page' as const : undefined, onClick }
    const content = (
        <>
            {icon && <span className="tds-side-menu-item__icon">{icon}</span>}
            <span className="tds-side-menu-item__label">{label}</span>
        </>
    )

    if (props.href === undefined) return <button type="button" {...shared}>{content}</button>

    const Link = props.as ?? 'a'

    return <Link href={props.href} {...shared}>{content}</Link>
}
