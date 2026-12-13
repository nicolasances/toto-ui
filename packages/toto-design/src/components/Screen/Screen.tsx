import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of Screen. */
export interface ScreenProps {
    children?: ReactNode        // The content of the screen.
    className?: string          // Extra class names.
}

/**
 * Sets the padding of a page and centers its content, with the width limited at the xl and 2xl breakpoints.
 */
export function Screen({ children, className }: ScreenProps) {

    return <div className={classNames('tds-screen', className)}>{children}</div>
}
