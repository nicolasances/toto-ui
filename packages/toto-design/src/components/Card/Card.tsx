import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of Card. */
export interface CardProps {
    children?: ReactNode                            // The content: usually a CardHeader first, then anything laid out with Stack and Row.
    variant?: 'subtle' | 'filled' | 'outlined' | 'raised'   // A faint fill, a stronger fill, a border only, or a surface lighter than the page. Defaults to 'subtle'.
    style?: 'standard' | 'compressed'               // Define how things are roomy vs squeezed
    padding?: '4' | '6'                             // Inner space, a spacing token. Defaults to '4'.
    onClick?: () => void                            // Makes the whole card a button. It must then contain no other interactive element.
    className?: string                              // Extra class names.
}

/**
 * A surface that groups content. With onClick the whole card is a real button, so Enter, Space and focus work.
 */
export function Card({ children, variant = 'subtle', style = 'standard', padding = '4', onClick, className }: CardProps) {

    const classes = classNames('tds-card', `tds-card--${variant}`, `tds-card--padding-${padding}`, `tds-card--style__${style}`, Boolean(onClick) && 'tds-card--clickable', className)

    if (onClick) return <button type="button" className={classes} onClick={onClick}>{children}</button>

    return <div className={classes}>{children}</div>
}
