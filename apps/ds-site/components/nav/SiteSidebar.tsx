import Link from 'next/link'
import { SideMenu, SideMenuHeader } from 'toto-design'
import type { SiteNav } from '../../lib/siteNav'
import { SiteMenuParts } from './SiteMenuParts'

/**
 * The navigation of the site on wide screens: a SideMenu sidebar with the site name, the sections and every component.
 */
export function SiteSidebar({ nav }: { nav: SiteNav }) {

    return (
        <SideMenu label="Site">
            <SideMenuHeader>
                <Link href={nav.home.href} className="text-2xl font-bold text-on-accent no-underline">{nav.home.label}</Link>
            </SideMenuHeader>
            <SiteMenuParts nav={nav} />
        </SideMenu>
    )
}
