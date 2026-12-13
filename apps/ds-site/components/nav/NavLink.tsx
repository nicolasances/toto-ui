'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { isCurrentLink } from '../../lib/siteNav'

/**
 * A link of the site navigation. It is highlighted, and announced as the current page, when it points to the page being shown.
 */
export function NavLink({ href, className, children }: { href: string, className?: string, children: string }) {

    const current = isCurrentLink(href, usePathname())

    return (
        <Link href={href} aria-current={current ? 'page' : undefined} className={`rounded-md px-2 py-1 text-inverse hover:bg-surface-glass ${current ? 'bg-surface-glass font-bold' : ''} ${className ?? ''}`}>
            {children}
        </Link>
    )
}
