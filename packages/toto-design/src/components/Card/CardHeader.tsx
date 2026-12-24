import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of CardHeader. */
export interface CardHeaderProps {
    title: string                       // The title of the card.
    subtitle?: string                   // Shown on the same line after the title, e.g. '3 issues', in regular weight. The title is cut before it. The component draws the separator.
    band?: boolean                      // A tinted background that stretches over the card's padding to its top and side edges. Defaults to false.
    as?: 'h2' | 'h3' | 'h4'             // The heading level of the title, to fit the page outline. Defaults to 'h2'.
    icon?: ReactNode                    // Shown before the title, usually an Icon.
    trailing?: ReactNode                // Shown at the end of the header, e.g. a count or a Button.
}

/**
 * The header of a Card: an optional icon, the title as a heading, and optional trailing content. Put it first in the Card.
 */
export function CardHeader({ title, subtitle, band = false, as: Heading = 'h2', icon, trailing }: CardHeaderProps) {

    return (
        <div className={classNames('tds-card-header', band && 'tds-card-header--band')}>
            {icon && <span className={`tds-card-header__icon tds-card-header-as__${Heading}`}>{icon}</span>}
            <Heading className={`tds-card-header__title tds-card-header-as__${Heading}`}>{title}</Heading>
            {subtitle && <span className={`tds-card-header__subtitle tds-card-header-as__${Heading}`}><span aria-hidden="true">·</span> {subtitle}</span>}
            {trailing && <span className={`tds-card-header__trailing tds-card-header-as__${Heading}`}>{trailing}</span>}
        </div>
    )
}
