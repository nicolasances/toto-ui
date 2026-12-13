import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of ListItem. */
export interface ListItemProps {
    title: string                   // The main text, on one line, cut with an ellipsis when too long.
    subtitle?: string               // A second, smaller line. It wraps.
    icon?: ReactNode                // An Icon, shown in a round frame before the text.
    leading?: ReactNode             // Any element before the text, without the frame, e.g. an avatar. Use it instead of icon.
    trailing?: ReactNode            // Shown at the end of the row, e.g. a count, a chevron Icon, or a Button in a non-clickable row.
    children?: ReactNode            // Free content under the title and subtitle, for custom rows.
    onClick?: () => void            // Makes the row a real button. It must then contain no other interactive element.
    className?: string              // Extra class names, on the list item.
}

/**
 * One row of a List: an icon or a leading element, a title, a subtitle, free content and trailing content.
 * With onClick the row is a real button inside the list item, so the list keeps its semantics and the keyboard works.
 */
export function ListItem({ title, subtitle, icon, leading, trailing, children, onClick, className }: ListItemProps) {

    const content = (
        <>
            {icon && <span className="tds-list-item__icon">{icon}</span>}
            {!icon && leading && <span className="tds-list-item__leading">{leading}</span>}
            <span className="tds-list-item__text">
                <span className="tds-list-item__title">{title}</span>
                {subtitle && <span className="tds-list-item__subtitle">{subtitle}</span>}
                {children}
            </span>
            {trailing && <span className="tds-list-item__trailing">{trailing}</span>}
        </>
    )

    return (
        <li className={classNames('tds-list-item', className)}>
            {onClick ? <button type="button" className="tds-list-item__row tds-list-item__row--clickable" onClick={onClick}>{content}</button> : <div className="tds-list-item__row">{content}</div>}
        </li>
    )
}
