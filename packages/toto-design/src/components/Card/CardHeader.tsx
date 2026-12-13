import type { ReactNode } from 'react'

/** Props of CardHeader. */
export interface CardHeaderProps {
    title: string                       // The title of the card.
    as?: 'h2' | 'h3' | 'h4'             // The heading level of the title, to fit the page outline. Defaults to 'h2'.
    icon?: ReactNode                    // Shown before the title, usually an Icon.
    trailing?: ReactNode                // Shown at the end of the header, e.g. a count or a Button.
}

/**
 * The header of a Card: an optional icon, the title as a heading, and optional trailing content. Put it first in the Card.
 */
export function CardHeader({ title, as: Heading = 'h2', icon, trailing }: CardHeaderProps) {

    return (
        <div className="tds-card-header">
            {icon && <span className="tds-card-header__icon">{icon}</span>}
            <Heading className="tds-card-header__title">{title}</Heading>
            {trailing && <span className="tds-card-header__trailing">{trailing}</span>}
        </div>
    )
}
