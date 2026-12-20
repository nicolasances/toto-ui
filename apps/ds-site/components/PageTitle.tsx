import type { ReactNode } from 'react'
import { Icon, Row, Stack } from 'toto-design'

/**
 * The title of a site page and the sentence under it, on the cyan page.
 */
export function PageTitle({ title, children, icon }: { title: string, children?: ReactNode, icon?: { src: string, size: "s" | "m" | "l" | "xl" } }) {

    return (
        <Stack gap="2">
            <Row>
                {icon && <Icon src={icon.src} size={icon.size} />}
                <h1 className="text-4xl font-bold text-on-accent">{title}</h1>
            </Row>
            {children && <div className="text-lg text-on-accent">{children}</div>}
        </Stack>
    )
}
