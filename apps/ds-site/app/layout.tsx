import type { ReactNode } from 'react'
import { Comfortaa } from 'next/font/google'
import 'toto-design/styles.css'
import './globals.css'

export const metadata = { title: 'Toto design system' }

const comfortaa = Comfortaa({ subsets: ['latin'], variable: '--font-comfortaa' })

/**
 * Root layout of the design system site.
 */
export default function RootLayout({ children }: { children: ReactNode }) {

    return (
        <html lang="en">
            <body className={comfortaa.variable}>{children}</body>
        </html>
    )
}
