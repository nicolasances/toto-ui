'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon, SideMenuGroup, SideMenuItem } from 'toto-design'
import { isCurrentLink, type SiteNav } from '../../lib/siteNav'

/**
 * The items of the site navigation, shared by the sidebar and the overlay menu: the sections, then every component in a group, then the toto-react page.
 * The item of the page being shown is active, so it is highlighted and announced as the current page.
 */
export function SiteMenuParts({ nav }: { nav: SiteNav }) {

    const pathname = usePathname()

    return (
        <>
            {nav.sections.map(section => <SideMenuItem icon={<Icon src={section.icon ?? ""}/>} key={section.href} label={section.label} href={section.href} as={Link} active={isCurrentLink(section.href, pathname)} />)}
            <SideMenuGroup label="Components" icon='/icons/puzzle.svg'>
                <SideMenuItem label={nav.componentsOverview.label} href={nav.componentsOverview.href} as={Link} active={pathname === nav.componentsOverview.href} />
                {nav.components.map(component => <SideMenuItem key={component.href} label={component.label} href={component.href} as={Link} active={isCurrentLink(component.href, pathname)} />)}
            </SideMenuGroup>
            {nav.afterComponents.map(section => <SideMenuItem key={section.href} label={section.label} href={section.href} as={Link} active={isCurrentLink(section.href, pathname)} />)}
        </>
    )
}
