import type { ElementType, ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { messageIdentity } from './notificationMessage'
import { useNotificationLifecycle } from './useNotificationLifecycle'

/** The action of a notification as a link: it goes to a page. */
interface NotificationLinkAction {
    label: string               // The text of the action.
    href: string                // Where the action goes.
    as?: ElementType            // The app's link component, e.g. Next's Link. Defaults to a plain <a>.
    onClick?: () => void        // Also run when the link is followed.
}

/** The action of a notification as a button: it runs something. */
interface NotificationButtonAction {
    label: string               // The text of the action.
    onClick: () => void         // What the action does.
    href?: never
    as?: never
}

/** Props of Notification. */
export interface NotificationProps {
    title: string                                           // The message, in bold.
    detail?: string                                         // Extra text next to the title.
    variant?: 'neutral' | 'success' | 'danger' | 'warning'  // The color of the badge and the default icon. Defaults to 'neutral'.
    icon?: ReactNode                                        // Replaces the default icon, usually an Icon.
    action?: NotificationLinkAction | NotificationButtonAction  // One action. With href it is a link, otherwise a button. Running it also closes the notification.
    duration?: number | null                                // Milliseconds until it closes by itself. Defaults to 6000. Null turns the timeout off.
    onClose: () => void                                     // Called once, when it has closed. The app then stops rendering it.
    className?: string                                      // Extra class names.
}

/**
 * A short, temporary message: a badge, a title, an optional detail and action, and a close button.
 *
 * It closes by itself, pausing while hovered or focused, and calls onClose once after its exit animation. It does not announce itself:
 * render it in the notification slot of AppShell, which is a polite live region.
 */
export function Notification({ title, detail, variant = 'neutral', icon, action, duration = 6000, onClose, className }: NotificationProps) {

    const identity = messageIdentity({ title, detail, variant, duration, actionLabel: action?.label })
    const { closing, requestClose, rootHandlers } = useNotificationLifecycle(identity, duration, onClose)
    const badgeIcon = icon ?? DEFAULT_ICONS[variant]

    return (
        <div className={classNames('tds-notification', `tds-notification--${variant}`, closing && 'tds-notification--closing', className)} {...rootHandlers}>
            {badgeIcon && <span className="tds-notification__badge" aria-hidden="true">{badgeIcon}</span>}
            <p className="tds-notification__text">
                <span className="tds-notification__title">{title}</span>
                {detail && <span className="tds-notification__detail">{detail}</span>}
            </p>
            {action && <NotificationAction action={action} onDone={requestClose} />}
            <button type="button" className="tds-notification__close" aria-label="Close notification" onClick={requestClose}>
                <CrossIcon />
            </button>
        </div>
    )
}

/** The action: a link or a button. Running it closes the notification. */
function NotificationAction({ action, onDone }: { action: NotificationProps['action'] & object, onDone: () => void }) {

    const onClick = () => {
        action.onClick?.()
        onDone()
    }

    if (action.href === undefined) return <button type="button" className="tds-notification__action" onClick={onClick}>{action.label}</button>

    const Link = action.as ?? 'a'

    return <Link href={action.href} className="tds-notification__action" onClick={onClick}>{action.label}</Link>
}

/** The check of the success variant, drawn here so apps do not supply a file. */
function CheckIcon() {

    return (
        <svg className="tds-notification__glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
        </svg>
    )
}

/** The exclamation mark of the danger and warning variants. */
function ExclamationIcon() {

    return (
        <svg className="tds-notification__glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" focusable="false">
            <path d="M8 3.5V9" />
            <path d="M8 12.25V12.3" />
        </svg>
    )
}

/** The × of the close button. */
function CrossIcon() {

    return (
        <svg className="tds-notification__glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M4 4L12 12M12 4L4 12" />
        </svg>
    )
}

const DEFAULT_ICONS: Record<NonNullable<NotificationProps['variant']>, ReactNode> = {
    neutral: null,
    success: <CheckIcon />,
    danger: <ExclamationIcon />,
    warning: <ExclamationIcon />,
}
