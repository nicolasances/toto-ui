import { Stack } from 'toto-design'
import type { SiteNav } from '../../lib/siteNav'
import { NavLink } from './NavLink'

/**
 * The navigation of the site on wide screens: the site name, the sections and, under Components, every component.
 */
export function SiteSidebar({ nav }: { nav: SiteNav }) {

    return (
        <nav aria-label="Site" className="min-h-full border-r border-subtle bg-surface-subtle px-4 py-6">
            <Stack gap="1">
                <NavLink href={nav.home.href} className="mb-4 text-xl">{nav.home.label}</NavLink>
                {nav.sections.map(section => <NavLink key={section.href} href={section.href} className="text-lg">{section.label}</NavLink>)}
                <Stack gap="1" className="pl-4">
                    {nav.components.map(component => <NavLink key={component.href} href={component.href} className="text-base">{component.label}</NavLink>)}
                </Stack>
            </Stack>
        </nav>
    )
}
