import { Children, type ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { Skeleton } from '../Skeleton/Skeleton'

/** How many skeleton rows a loading list shows. */
const SKELETON_ROWS = 3

/** Props of List. */
export interface ListProps {
    children?: ReactNode            // The ListItems. Map your data to ListItems in the app.
    loading?: boolean               // Shows skeleton rows instead of the items, announced as busy.
    loadingLabel?: string           // What screen readers announce while loading. Defaults to 'Loading': pass it in the language of the app.
    empty?: ReactNode               // Shown when there are no items and it is not loading. No default text: pass it in the language of the app.
    dividers?: boolean              // Draws a line between items. Defaults to false.
    className?: string              // Extra class names.
}

/**
 * A vertical list of ListItems, with a loading state (skeleton rows) and an empty state.
 */
export function List({ children, loading = false, loadingLabel = 'Loading', empty, dividers = false, className }: ListProps) {

    const classes = classNames('tds-list', dividers && 'tds-list--dividers', className)

    if (loading) return <ul className={classes} aria-busy="true" aria-label={loadingLabel}>{Array.from({ length: SKELETON_ROWS }, (_, index) => <SkeletonRow key={index} />)}</ul>

    if (Children.toArray(children).length === 0) return empty ? <div className="tds-list__empty">{empty}</div> : null

    return <ul className={classes}>{children}</ul>
}

/**
 * A placeholder row shaped like a ListItem with an icon, a title and a subtitle.
 */
function SkeletonRow() {

    return (
        <li className="tds-list__skeleton" aria-hidden="true">
            <Skeleton shape="circle" className="tds-list__skeleton-icon" />
            <span className="tds-list__skeleton-text">
                <Skeleton className="tds-list__skeleton-bar tds-list__skeleton-bar--title" />
                <Skeleton className="tds-list__skeleton-bar tds-list__skeleton-bar--subtitle" />
            </span>
        </li>
    )
}
