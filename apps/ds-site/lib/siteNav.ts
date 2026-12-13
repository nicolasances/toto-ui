/** A link of the site navigation. */
export interface NavLinkItem {
    label: string       // The text of the link.
    href: string        // The path the link goes to.
}

/** The navigation of the site: the site name (the link home), the sections, and one link per component. */
export interface SiteNav {
    home: NavLinkItem           // The site name, linking to the home page. Shown in the sidebar and in the mobile header.
    sections: NavLinkItem[]     // Tokens, Layout, Components. Shown in the sidebar and in the mobile header.
    components: NavLinkItem[]   // One link per component page. Shown in the sidebar only, under Components.
}

/** The link home: the site name. */
const HOME: NavLinkItem = { label: 'Toto design system', href: '/' }

/** The sections, in the order they are shown. */
const SECTIONS: NavLinkItem[] = [
    { label: 'Tokens', href: '/tokens' },
    { label: 'Layout', href: '/layout' },
    { label: 'Components', href: '/components' },
]

/**
 * Builds the navigation of the site.
 *
 * @param {string[]} componentNames - The names of the components that have a page, in the order to show them.
 *
 * @returns {SiteNav} The link home, the sections and the component links.
 */
export function buildSiteNav(componentNames: string[]): SiteNav {

    return { home: HOME, sections: SECTIONS, components: componentNames.map(name => ({ label: name, href: `/components/${name}` })) }
}

/**
 * Tells whether a link points to the page being shown.
 *
 * Rules:
 * - Home is current on the home page only.
 * - Any other link is current on its own page and on the pages under it (Components is current on /components/AppShell).
 *
 * @param {string} href - The path of the link.
 * @param {string} pathname - The path of the page being shown.
 *
 * @returns {boolean} true if the link is current.
 */
export function isCurrentLink(href: string, pathname: string): boolean {

    if (href === '/') return pathname === '/'

    return pathname === href || pathname.startsWith(`${href}/`)
}
