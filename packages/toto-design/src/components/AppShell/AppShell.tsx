import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of AppShell. */
export interface AppShellProps {
    children?: ReactNode        // The content. It fills the remaining height and scrolls on its own.
    header?: ReactNode          // The header, at the top. Hidden from the lg breakpoint up when there is a sidebar.
    footer?: ReactNode          // The footer, at the bottom. When set, content fades out above it.
    notification?: ReactNode    // A Notification, shown at the top of the main area, centered, above the header and the content. It does not push them down.
    sidebar?: ReactNode         // The sidebar. From the lg breakpoint up it is a full-height left column and replaces the header.
    className?: string          // Extra class names.
}

/**
 * The frame of every Toto screen: header, scrolling content, optional footer, optional sidebar and optional notification.
 *
 * Safe areas are respected, so the app must set viewport-fit=cover in its viewport meta tag.
 */
export function AppShell({ children, header, footer, sidebar, notification, className }: AppShellProps) {

    return (
        <div className={classNames('tds-app-shell', Boolean(sidebar) && 'tds-app-shell--with-sidebar', className)}>
            {sidebar && <aside className="tds-app-shell__sidebar">{sidebar}</aside>}
            <div className="tds-app-shell__main">
                <div className="tds-app-shell__notification" role="status" aria-live="polite" aria-atomic="true">{notification}</div>
                {header && <header className="tds-app-shell__header">{header}</header>}
                <main className="tds-app-shell__content">{children}</main>
                {footer && <div className="tds-app-shell__fade" aria-hidden="true" />}
                {footer && <footer className="tds-app-shell__footer">{footer}</footer>}
            </div>
        </div>
    )
}
