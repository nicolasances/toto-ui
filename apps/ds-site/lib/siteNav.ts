/** A link of the site navigation. */
export interface NavLinkItem {
    label: string       // The text of the link.
    href: string        // The path the link goes to.
    icon?: string       // Icon to show, if one
}

/** The navigation of the site: the site name (the link home), the sections, and the Components group. */
export interface SiteNav {
    home: NavLinkItem                   // The site name, linking to the home page. Shown at the top of the sidebar and in the mobile header.
    sections: NavLinkItem[]             // Tokens, Layout.
    componentsOverview: NavLinkItem     // The first link of the Components group: the page listing every component.
    components: NavLinkItem[]           // One link per component page, in the Components group.
    afterComponents: NavLinkItem[]      // The sections shown after the Components group: toto-react.
}

/** The link home: the site name. */
const HOME: NavLinkItem = { label: 'Toto Design System', href: '/' }

/** The sections, in the order they are shown. */
const SECTIONS: NavLinkItem[] = [
    { label: 'Tokens', href: '/tokens', icon: "/icons/token.svg" },
    { label: 'Layout', href: '/layout', icon: "/icons/layout.svg" },
]

/** The sections shown after the Components group. */
const AFTER_COMPONENTS: NavLinkItem[] = [
    { label: 'toto-react', href: '/toto-react' },
]

/** The link to the page listing every component. */
const COMPONENTS_OVERVIEW: NavLinkItem = { label: 'Overview', href: '/components' }

/**
 * Builds the navigation of the site.
 *
 * @param {string[]} componentNames - The names of the components that have a page, in the order to show them.
 *
 * @returns {SiteNav} The link home, the sections, the components overview, the component links and the sections after them.
 */
export function buildSiteNav(componentNames: string[]): SiteNav {

    return { home: HOME, sections: SECTIONS, componentsOverview: COMPONENTS_OVERVIEW, components: componentNames.map(name => ({ label: name, href: `/components/${name}` })), afterComponents: AFTER_COMPONENTS }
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
