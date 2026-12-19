import type { ReactNode } from 'react'
import { Section } from 'toto-design'

/**
 * A titled block of a site page: a Section on the light surface, so dark text reads well on the cyan page.
 */
export function Panel({ id, title, children }: { id?: string, title?: string, children: ReactNode }) {

    return (
        <div id={id} className="scroll-mt-6 overflow-x-auto rounded-lg bg-surface-raised px-4 text-primary">
            <Section title={title}>{children}</Section>
        </div>
    )
}
