import type { ReactNode } from 'react'
import 'toto-design/styles.css'

export const metadata = { title: 'Toto design system' }

/**
 * Root layout of the design system site.
 */
export default function RootLayout({ children }: { children: ReactNode }) {

    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    )
}
