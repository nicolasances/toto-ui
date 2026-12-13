import type { ReactNode } from 'react'
import { AppShell } from 'toto-design'
import { SiteHeader } from '../../components/nav/SiteHeader'
import { SiteSidebar } from '../../components/nav/SiteSidebar'
import { allManifests } from '../../lib/componentManifests'
import { buildSiteNav } from '../../lib/siteNav'

/**
 * The frame of every page of the site: AppShell, with the navigation in the sidebar on wide screens and in the header on narrow ones.
 * The bare pages (the AppShell frames shown in the Layout page's iframes, the token test page) are outside this group, so they get no frame.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {

    const nav = buildSiteNav(allManifests().map(manifest => manifest.name))

    return <AppShell header={<SiteHeader nav={nav} />} sidebar={<SiteSidebar nav={nav} />}>{children}</AppShell>
}
