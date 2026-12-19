'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button, Icon, Row, SideMenu } from 'toto-design'
import type { SiteNav } from '../../lib/siteNav'
import { SiteMenuParts } from './SiteMenuParts'

/**
 * The navigation of the site on narrow screens: the site name, and a menu button opening the same items as the sidebar in an overlay.
 */
export function SiteHeader({ nav }: { nav: SiteNav }) {

    const [open, setOpen] = useState(false)

    return (
        <div className="w-full px-2">
            <Row gap="2" justify="between">
                <Link href={nav.home.href} className="text-lg font-bold text-on-accent no-underline">{nav.home.label}</Link>
                <Button icon={<Icon src="/icons/menu.svg" />} aria-label="Menu" variant="ghost" onClick={() => setOpen(true)} />
            </Row>
            <SideMenu label="Site" variant="overlay" open={open} onClose={() => setOpen(false)}>
                <SiteMenuParts nav={nav} />
            </SideMenu>
        </div>
    )
}
