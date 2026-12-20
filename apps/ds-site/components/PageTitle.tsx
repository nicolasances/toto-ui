import type { ReactNode } from 'react'
import { Stack } from 'toto-design'

/**
 * The title of a site page and the sentence under it, on the cyan page.
 */
export function PageTitle({ title, children }: { title: string, children?: ReactNode }) {

    return (
        <Stack gap="2">
            <h1 className="text-4xl font-bold text-on-accent">{title}</h1>
            {children && <div className="text-lg text-on-accent">{children}</div>}
        </Stack>
    )
}
