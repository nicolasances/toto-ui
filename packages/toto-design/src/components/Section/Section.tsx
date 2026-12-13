import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of Section. */
export interface SectionProps {
    title?: string              // The heading of the section. Without it, the section has no heading.
    children?: ReactNode        // The content of the section.
    className?: string          // Extra class names.
}

/**
 * Groups content with a consistent vertical rhythm and an optional title.
 */
export function Section({ title, children, className }: SectionProps) {

    return (
        <section className={classNames('tds-section', className)}>
            {title && <h2 className="tds-section__title">{title}</h2>}
            {children}
        </section>
    )
}
