import { Row } from 'toto-design'
import type { SiteNav } from '../../lib/siteNav'
import { NavLink } from './NavLink'

/**
 * The navigation of the site on narrow screens: the site name and the sections, in one line. Components are reached through the Components page.
 */
export function SiteHeader({ nav }: { nav: SiteNav }) {

    return (
        <nav aria-label="Site" className="w-full px-2">
            <Row gap="1" justify="between">
                <NavLink href={nav.home.href} className="text-base">Toto</NavLink>
                <Row gap="1">
                    {nav.sections.map(section => <NavLink key={section.href} href={section.href} className="text-sm">{section.label}</NavLink>)}
                </Row>
            </Row>
        </nav>
    )
}
