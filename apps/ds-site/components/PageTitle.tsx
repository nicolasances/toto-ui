import type { ReactNode } from 'react'
import { Icon, Row, Stack } from 'toto-design'

/**
 * The title of a site page and the sentence under it, on the cyan page.
 */
export function PageTitle({ title, children, icon }: { title: string, children?: ReactNode, icon?: { src: string, size: "s" | "m" | "l" | "xl" | "2xl" | "3xl", gap?: number  } }) {

    return (
        <Stack gap="2">
            <Row gap={icon?.gap ?? 4}>
                {icon && <Icon src={icon.src} size={icon.size} />}
                <h1 className="text-4xl font-bold">{title}</h1>
            </Row>
            {children && <div className="text-lg">{children}</div>}
        </Stack>
    )
}
