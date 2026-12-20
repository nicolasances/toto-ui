import Link from 'next/link'
import { Icon, SideMenu, SideMenuHeader } from 'toto-design'
import type { SiteNav } from '../../lib/siteNav'
import { SiteMenuParts } from './SiteMenuParts'

/**
 * The navigation of the site on wide screens: a SideMenu sidebar with the site name, the sections and every component.
 */
export function SiteSidebar({ nav }: { nav: SiteNav }) {

    return (
        <SideMenu label="Site">
            <SideMenuHeader>
                <Link href={nav.home.href} className="text-2xl font-bold text-on-accent no-underline">
                    <div className='flex items-center'>
                        <span><Icon src="logos/fire-monkey.svg" size='xl' color="highlight"/></span>
                        <span className='pb-2 text-highlight'>Toto Design</span>
                    </div>
                </Link>
            </SideMenuHeader>
            <SiteMenuParts nav={nav} />
        </SideMenu>
    )
}
