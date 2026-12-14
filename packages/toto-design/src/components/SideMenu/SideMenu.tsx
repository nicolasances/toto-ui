import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { SideMenuContext } from './SideMenuContext'

/** Props shared by both presentations of SideMenu. */
interface SideMenuBaseProps {
    label: string               // The name of the navigation, announced by screen readers, e.g. "Main".
    children?: ReactNode        // The parts of the menu: SideMenuHeader, SideMenuItem, SideMenuToggle, SideMenuGroup, SideMenuSpacer, SideMenuFooter.
    className?: string          // Extra class names, on the navigation.
}

/** A SideMenu always shown, e.g. in AppShell's sidebar slot. */
interface SideMenuSidebarProps extends SideMenuBaseProps {
    variant?: 'sidebar'
    open?: never
    onClose?: never
}

/** A SideMenu that slides in over the page when the app opens it. */
interface SideMenuOverlayProps extends SideMenuBaseProps {
    variant: 'overlay'
    open: boolean               // Whether the menu is shown. The app owns this state.
    onClose: () => void         // Called when the menu asks to close: Escape, a click on the backdrop, or an item click. The app sets open to false.
}

/** Props of SideMenu: a permanent sidebar, or an overlay the app opens. */
export type SideMenuProps = SideMenuSidebarProps | SideMenuOverlayProps

/**
 * The navigation menu of an app, built from its parts.
 *
 * - As a sidebar (default) it is a permanent column, made for AppShell's sidebar slot.
 * - As an overlay it is a native modal dialog sliding in from the right: focus stays inside, Escape and a click on the backdrop close it, and focus goes back to the element that opened it.
 */
export function SideMenu(props: SideMenuProps) {

    if (props.variant === 'overlay') return <SideMenuOverlay {...props} />

    return <nav className={classNames('tds-side-menu', 'tds-side-menu--sidebar', props.className)} aria-label={props.label}>{props.children}</nav>
}

/**
 * The overlay presentation: a modal dialog kept in step with the app's open state.
 */
function SideMenuOverlay({ label, children, className, open, onClose }: SideMenuOverlayProps) {

    const dialogRef = useRef<HTMLDialogElement>(null)

    useEffect(() => {

        const dialog = dialogRef.current

        if (!dialog) return

        if (open && !dialog.open) dialog.showModal()
        else if (!open && dialog.open) dialog.close()

    }, [open])

    /** A click on the dialog element itself is a click on its backdrop: the panel fills the dialog, so clicks inside land on its content. */
    const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {

        if (event.target === event.currentTarget) onClose()
    }

    return (
        <dialog ref={dialogRef} className="tds-side-menu-dialog" aria-label={label} onClose={() => open && onClose()} onClick={closeOnBackdrop}>
            <nav className={classNames('tds-side-menu', 'tds-side-menu--overlay', className)} aria-label={label}>
                <SideMenuContext.Provider value={{ close: onClose }}>{children}</SideMenuContext.Provider>
            </nav>
        </dialog>
    )
}
